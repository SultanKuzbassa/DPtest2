const { pool } = require('../config/database');
const { validationResult, body } = require('express-validator');

// Получение списка всех пользователей (только для админа)
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, role, is_blocked } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT id, username, email, role, is_blocked, created_at,
                   (SELECT COUNT(*) FROM goals WHERE user_id = users.id) as goals_count
            FROM users
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += ' AND (username LIKE ? OR email LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (role) {
            query += ' AND role = ?';
            params.push(role);
        }
        if (is_blocked !== undefined) {
            query += ' AND is_blocked = ?';
            params.push(is_blocked === 'true' ? 1 : 0);
        }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [users] = await pool.query(query, params);

        // Общее количество для пагинации
        let countQuery = 'SELECT COUNT(*) as count FROM users WHERE 1=1';
        const countParams = [];

        if (search) {
            countQuery += ' AND (username LIKE ? OR email LIKE ?)';
            countParams.push(`%${search}%`, `%${search}%`);
        }
        if (role) {
            countQuery += ' AND role = ?';
            countParams.push(role);
        }
        if (is_blocked !== undefined) {
            countQuery += ' AND is_blocked = ?';
            countParams.push(is_blocked === 'true' ? 1 : 0);
        }

        const [countResult] = await pool.query(countQuery, countParams);
        const total = countResult[0].count;

        res.json({
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Ошибка получения пользователей:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Блокировка пользователя
const blockUser = async (req, res) => {
    try {
        const { id } = req.params;

        const [user] = await pool.query('SELECT id, role FROM users WHERE id = ?', [id]);

        if (user.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        if (user[0].role === 'admin') {
            return res.status(400).json({ error: 'Нельзя заблокировать администратора' });
        }

        await pool.query('UPDATE users SET is_blocked = TRUE WHERE id = ?', [id]);
        res.json({ message: 'Пользователь заблокирован' });
    } catch (error) {
        console.error('Ошибка блокировки:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Разблокировка пользователя
const unblockUser = async (req, res) => {
    try {
        const { id } = req.params;

        const [user] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);

        if (user.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        await pool.query('UPDATE users SET is_blocked = FALSE WHERE id = ?', [id]);
        res.json({ message: 'Пользователь разблокирован' });
    } catch (error) {
        console.error('Ошибка разблокировки:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Удаление пользователя
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const [user] = await pool.query('SELECT id, role FROM users WHERE id = ?', [id]);

        if (user.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        if (user[0].role === 'admin') {
            return res.status(400).json({ error: 'Нельзя удалить администратора' });
        }

        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        res.json({ message: 'Пользователь удалён' });
    } catch (error) {
        console.error('Ошибка удаления:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Создание пользователя администратором
const createUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const bcrypt = require('bcryptjs');
        const { username, email, password, role } = req.body;

        const [existing] = await pool.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Пользователь с таким именем или email уже существует' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, passwordHash, role || 'user']
        );

        res.status(201).json({
            message: 'Пользователь создан',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Ошибка создания пользователя:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

module.exports = {
    getAllUsers,
    blockUser,
    unblockUser,
    deleteUser,
    createUser: [
        body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Имя от 3 до 50 символов'),
        body('email').isEmail().normalizeEmail().withMessage('Некорректный email'),
        body('password').isLength({ min: 6 }).withMessage('Пароль минимум 6 символов'),
        body('role').optional().isIn(['user', 'admin']).withMessage('Неверная роль'),
        createUser
    ]
};
