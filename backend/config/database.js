const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'webtracker',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Проверка подключения
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✓ Подключение к БД успешно');
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Ошибка подключения к БД:', error.message);
        return false;
    }
}

module.exports = { pool, testConnection };
