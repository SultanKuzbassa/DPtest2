const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Middleware для проверки JWT токена
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Токен не предоставлен' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;

        // Проверка, не заблокирован ли пользователь
        const [rows] = await pool.query(
            'SELECT is_blocked, role FROM users WHERE id = ?',
            [decoded.id]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Пользователь не найден' });
        }

        if (rows[0].is_blocked) {
            return res.status(403).json({ error: 'Учётная запись заблокирована' });
        }

        req.user.role = rows[0].role;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Срок действия токена истёк' });
        }
        return res.status(403).json({ error: 'Неверный токен' });
    }
};

// Middleware для проверки роли администратора
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён. Требуются права администратора' });
    }
    next();
};

// Middleware для проверки, что пользователь работает со своими данными
const isOwner = async (req, res, next) => {
    const userId = parseInt(req.params.userId || req.body.userId);
    
    if (req.user.role === 'admin' || req.user.id === userId) {
        next();
    } else {
        return res.status(403).json({ error: 'Доступ запрещён' });
    }
};

module.exports = { authenticateToken, isAdmin, isOwner };
