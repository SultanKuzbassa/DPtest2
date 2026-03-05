const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Публичные маршруты
router.post('/register', authController.register);
router.post('/login', authController.login);

// Защищённые маршруты
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
