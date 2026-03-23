const { pool } = require('../config/database');
const { validationResult, body } = require('express-validator');

// Получение всех категорий (общие для всех)
const getCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            `SELECT c.id, c.name, c.color, c.created_at,
                    COUNT(g.id) as goalsCount
             FROM categories c
             LEFT JOIN goals g ON c.id = g.category_id AND g.user_id = ?
             GROUP BY c.id, c.name, c.color, c.created_at
             ORDER BY c.name`,
            [req.user.id]
        );

        res.json({ categories });
    } catch (error) {
        console.error('Ошибка получения категорий:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Создание категории (только админ)
const createCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, color } = req.body;

        const [result] = await pool.query(
            'INSERT INTO categories (name, color) VALUES (?, ?)',
            [name, color || '#3498db']
        );

        res.status(201).json({
            message: 'Категория создана',
            categoryId: result.insertId
        });
    } catch (error) {
        console.error('Ошибка создания категории:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Обновление категории (только админ)
const updateCategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { id } = req.params;
        const { name, color } = req.body;

        const [existing] = await pool.query(
            'SELECT id FROM categories WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }

        const fields = [];
        const values = [];

        if (name !== undefined) { fields.push('name = ?'); values.push(name); }
        if (color !== undefined) { fields.push('color = ?'); values.push(color); }

        if (fields.length === 0) {
            return res.status(400).json({ error: 'Нет данных для обновления' });
        }

        values.push(id);
        await pool.query(
            `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
            values
        );

        res.json({ message: 'Категория обновлена' });
    } catch (error) {
        console.error('Ошибка обновления категории:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

// Удаление категории (только админ)
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query(
            'SELECT id FROM categories WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }

        await pool.query('DELETE FROM categories WHERE id = ?', [id]);
        res.json({ message: 'Категория удалена' });
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};

module.exports = {
    getCategories,
    createCategory: [
        body('name').trim().notEmpty().withMessage('Название категории обязательно'),
        body('name').trim().isLength({ max: 100 }).withMessage('Название максимум 100 символов'),
        createCategory
    ],
    updateCategory: [
        body('name').optional().trim().isLength({ max: 100 }).withMessage('Название максимум 100 символов'),
        updateCategory
    ],
    deleteCategory
};
