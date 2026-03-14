const { pool } = require('../config/database');
const { validationResult, body } = require('express-validator');

// Получение всех целей пользователя с фильтрацией и сортировкой
const getGoals = async (req, res) => {
    try {
        const { status, category, priority, sortBy = 'priority', order = 'DESC', search } = req.query;
        // Ensure priority sorting is ascending (high → low) regardless of 'order' param
        const effectiveOrder = sortBy === 'priority' ? 'DESC' : order;
        
        let query = `
            SELECT g.*, c.name as category_name, c.color as category_color
            FROM goals g
            LEFT JOIN categories c ON g.category_id = c.id
            WHERE g.user_id = ?
        `;
        const params = [req.user.id];

        // Фильтрация
        if (status) {
            query += ' AND g.status = ?';
            params.push(status);
        }
        if (category) {
            query += ' AND g.category_id = ?';
            params.push(category);
        }
        if (priority) {
            query += ' AND g.priority = ?';
            params.push(priority);
        }
        if (search) {
            query += ' AND (g.title LIKE ? OR g.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        // Сортировка
        const validSortFields = ['created_at', 'updated_at', 'start_date', 'end_date', 'progress', 'priority'];
        const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        
        // Приоритет для сортировки
        const priorityOrder = sortBy === 'priority' ? 
            "FIELD(g.priority, 'high', 'medium', 'low')" : 'g.' + sortField;
        
        query += ` ORDER BY ${priorityOrder} ${sortOrder}`;

        const [goals] = await pool.query(query, params);

        // Получение подцелей для каждой цели
        for (const goal of goals) {
            const [subgoals] = await pool.query(
                'SELECT id, title, is_completed FROM subgoals WHERE goal_id = ?',
                [goal.id]
            );
            goal.subgoals = subgoals;
        }

        res.json({ goals });
    } catch (error) {
        console.error('Ошибка получения целей:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Получение одной цели
const getGoal = async (req, res) => {
    try {
        const { id } = req.params;

        const [goals] = await pool.query(`
            SELECT g.*, c.name as category_name, c.color as category_color
            FROM goals g
            LEFT JOIN categories c ON g.category_id = c.id
            WHERE g.id = ? AND g.user_id = ?
        `, [id, req.user.id]);

        if (goals.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        const [subgoals] = await pool.query(
            'SELECT id, title, is_completed FROM subgoals WHERE goal_id = ?',
            [id]
        );

        goals[0].subgoals = subgoals;
        res.json({ goal: goals[0] });
    } catch (error) {
        console.error('Ошибка получения цели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Создание новой цели
const createGoal = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { title, description, category_id, status, priority, start_date, end_date, subgoals } = req.body;

        const [result] = await pool.query(
            `INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, category_id || null, title, description || null, status || 'planned', 
             priority || 'medium', start_date || null, end_date || null]
        );

        // Добавление подцелей
        if (subgoals && Array.isArray(subgoals)) {
            const subgoalValues = subgoals.map(sg => [result.insertId, sg.title]);
            await pool.query(
                'INSERT INTO subgoals (goal_id, title) VALUES ?',
                [subgoalValues]
            );
        }

        res.status(201).json({
            message: 'Цель создана',
            goalId: result.insertId
        });
    } catch (error) {
        console.error('Ошибка создания цели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Обновление цели
const updateGoal = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { id } = req.params;
        const { title, description, category_id, status, priority, start_date, end_date, progress } = req.body;

        // Проверка владения
        const [existing] = await pool.query(
            'SELECT user_id FROM goals WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        if (existing[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'Доступ запрещён' });
        }

        const fields = [];
        const values = [];

        if (title !== undefined) { fields.push('title = ?'); values.push(title); }
        if (description !== undefined) { fields.push('description = ?'); values.push(description); }
        if (category_id !== undefined) { 
            fields.push('category_id = ?'); 
            values.push(category_id === '' ? null : category_id); 
        }
        if (status !== undefined) { fields.push('status = ?'); values.push(status); }
        if (priority !== undefined) { fields.push('priority = ?'); values.push(priority); }
        if (start_date !== undefined) {
        const formattedStart = start_date ? new Date(start_date).toISOString().slice(0, 10) : null;
        fields.push('start_date = ?');
        values.push(formattedStart);
      }
        if (end_date !== undefined) {
        const formattedEnd = end_date ? new Date(end_date).toISOString().slice(0, 10) : null;
        fields.push('end_date = ?');
        values.push(formattedEnd);
      }
        if (progress !== undefined) { fields.push('progress = ?'); values.push(progress); }

        if (fields.length === 0) {
            return res.status(400).json({ error: 'Нет данных для обновления' });
        }

        values.push(id);
        await pool.query(
            `UPDATE goals SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        res.json({ message: 'Цель обновлена' });
    } catch (error) {
        console.error('Ошибка обновления цели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Удаление цели
const deleteGoal = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query(
            'SELECT user_id FROM goals WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        if (existing[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'Доступ запрещён' });
        }

        await pool.query('DELETE FROM goals WHERE id = ?', [id]);
        res.json({ message: 'Цель удалена' });
    } catch (error) {
        console.error('Ошибка удаления цели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Добавление подцели
const addSubgoal = async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;

        const [goals] = await pool.query(
            'SELECT user_id FROM goals WHERE id = ?',
            [id]
        );

        if (goals.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        if (goals[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'Доступ запрещён' });
        }

        const [result] = await pool.query(
            'INSERT INTO subgoals (goal_id, title) VALUES (?, ?)',
            [id, title]
        );

        res.status(201).json({ message: 'Подцель добавлена', subgoalId: result.insertId });
    } catch (error) {
        console.error('Ошибка добавления подцели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Обновление статуса подцели
const updateSubgoal = async (req, res) => {
    try {
        const { goalId, subgoalId } = req.params;
        const { is_completed } = req.body;

        const [goals] = await pool.query(
            'SELECT user_id FROM goals WHERE id = ?',
            [goalId]
        );

        if (goals.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        if (goals[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'Доступ запрещён' });
        }

        await pool.query(
            'UPDATE subgoals SET is_completed = ? WHERE id = ? AND goal_id = ?',
            [is_completed, subgoalId, goalId]
        );

        // Обновление прогресса цели
        const [subgoals] = await pool.query(
            'SELECT is_completed FROM subgoals WHERE goal_id = ?',
            [goalId]
        );

        const completed = subgoals.filter(s => s.is_completed).length;
        const progress = subgoals.length > 0 ? Math.round((completed / subgoals.length) * 100) : 0;

        await pool.query('UPDATE goals SET progress = ? WHERE id = ?', [progress, goalId]);

        res.json({ message: 'Подцель обновлена', progress });
    } catch (error) {
        console.error('Ошибка обновления подцели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Удаление подцели
const deleteSubgoal = async (req, res) => {
    try {
        const { goalId, subgoalId } = req.params;

        const [goals] = await pool.query(
            'SELECT user_id FROM goals WHERE id = ?',
            [goalId]
        );

        if (goals.length === 0) {
            return res.status(404).json({ error: 'Цель не найдена' });
        }

        if (goals[0].user_id !== req.user.id) {
            return res.status(403).json({ error: 'Доступ запрещён' });
        }

        await pool.query('DELETE FROM subgoals WHERE id = ? AND goal_id = ?', [subgoalId, goalId]);

        // Пересчёт прогресса
        const [subgoals] = await pool.query(
            'SELECT is_completed FROM subgoals WHERE goal_id = ?',
            [goalId]
        );

        const completed = subgoals.filter(s => s.is_completed).length;
        const progress = subgoals.length > 0 ? Math.round((completed / subgoals.length) * 100) : 0;

        await pool.query('UPDATE goals SET progress = ? WHERE id = ?', [progress, goalId]);

        res.json({ message: 'Подцель удалена', progress });
    } catch (error) {
        console.error('Ошибка удаления подцели:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Получение статистики
const getStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Общая статистика
        const [totalGoals] = await pool.query(
            'SELECT COUNT(*) as count FROM goals WHERE user_id = ?',
            [userId]
        );

        const [statusStats] = await pool.query(`
            SELECT status, COUNT(*) as count 
            FROM goals 
            WHERE user_id = ? 
            GROUP BY status
        `, [userId]);

        const [priorityStats] = await pool.query(`
            SELECT priority, COUNT(*) as count 
            FROM goals 
            WHERE user_id = ? 
            GROUP BY priority
        `, [userId]);

        const [categoryStats] = await pool.query(`
            SELECT c.id, c.name, c.color, COUNT(g.id) as count
            FROM categories c
            LEFT JOIN goals g ON c.id = g.category_id AND g.user_id = ?
            GROUP BY c.id, c.name, c.color
        `, [userId]);

        // Прогресс по завершённым
        const [completedStats] = await pool.query(
            'SELECT AVG(progress) as avg_progress FROM goals WHERE user_id = ? AND status = "completed"',
            [userId]
        );

        // Цели с дедлайнами
        const [upcomingDeadlines] = await pool.query(`
            SELECT id, title, end_date 
            FROM goals 
            WHERE user_id = ? AND end_date IS NOT NULL AND status != 'completed'
            ORDER BY end_date ASC
            LIMIT 5
        `, [userId]);

        res.json({
            total: totalGoals[0].count,
            byStatus: statusStats.reduce((acc, s) => ({ ...acc, [s.status]: s.count }), {}),
            byPriority: priorityStats.reduce((acc, p) => ({ ...acc, [p.priority]: p.count }), {}),
            byCategory: categoryStats,
            avgCompletedProgress: completedStats[0].avg_progress || 0,
            upcomingDeadlines
        });
    } catch (error) {
        console.error('Ошибка получения статистики:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

module.exports = {
    getGoals,
    getGoal,
    createGoal: [
        body('title').trim().notEmpty().withMessage('Название обязательно'),
        body('title').trim().isLength({ max: 200 }).withMessage('Название максимум 200 символов'),
        createGoal
    ],
    updateGoal: [
        body('title').optional().trim().isLength({ max: 200 }).withMessage('Название максимум 200 символов'),
        updateGoal
    ],
    deleteGoal,
    addSubgoal: [
        body('title').trim().notEmpty().withMessage('Название подцели обязательно'),
        addSubgoal
    ],
    updateSubgoal,
    deleteSubgoal,
    getStats
};
