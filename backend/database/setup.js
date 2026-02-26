const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setup() {
    console.log('🔧 Настройка базы данных WebTracker...\n');

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || ''
    });

    try {
        // Создание БД
        await connection.query('DROP DATABASE IF EXISTS webtracker');
        await connection.query('CREATE DATABASE webtracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        await connection.query('USE webtracker');
        console.log('✓ База данных создана');

        // Создание таблиц
        await connection.query(`
            CREATE TABLE users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('user', 'admin') DEFAULT 'user',
                is_blocked BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
            CREATE TABLE categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                color VARCHAR(7) DEFAULT '#3498db',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
            CREATE TABLE goals (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                category_id INT,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                status ENUM('planned', 'in_progress', 'completed') DEFAULT 'planned',
                priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
                start_date DATE,
                end_date DATE,
                progress INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            )
        `);

        await connection.query(`
            CREATE TABLE subgoals (
                id INT AUTO_INCREMENT PRIMARY KEY,
                goal_id INT NOT NULL,
                title VARCHAR(200) NOT NULL,
                is_completed BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
            )
        `);

        // Индексы
        await connection.query('CREATE INDEX idx_goals_user ON goals(user_id)');
        await connection.query('CREATE INDEX idx_goals_status ON goals(status)');
        console.log('✓ Таблицы созданы');

        // Генерация хеша пароля
        const password = 'Test123!';
        const passwordHash = await bcrypt.hash(password, 10);

        // Пользователи
        await connection.query(
            `INSERT INTO users (username, email, password_hash, role, is_blocked) VALUES 
             ('admin', 'admin@webtracker.com', ?, 'admin', FALSE),
             ('ivan', 'ivan@test.com', ?, 'user', FALSE),
             ('maria', 'maria@test.com', ?, 'user', FALSE),
             ('petr', 'petr@test.com', ?, 'user', TRUE),
             ('olga', 'olga@test.com', ?, 'user', FALSE)`,
            Array(5).fill(passwordHash)
        );
        console.log('✓ Пользователи созданы');

        // Категории
        await connection.query(
            `INSERT INTO categories (name, color) VALUES
             ('Работа', '#3498db'),
             ('Обучение', '#9b59b6'),
             ('Здоровье', '#27ae60'),
             ('Финансы', '#f39c12'),
             ('Личное', '#e74c3c'),
             ('Путешествия', '#1abc9c')`
        );
        console.log('✓ Категории созданы');

        // Цели
        await connection.query(
            `INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
             (2, 1, 'Завершить проект WebTracker', 'Разработка полнофункционального приложения', 'in_progress', 'high', '2026-01-01', '2026-04-01', 75),
             (2, 1, 'Подготовить документацию', 'Написать README и инструкцию', 'planned', 'medium', '2026-03-01', '2026-03-30', 0),
             (2, 2, 'Изучить React Hooks', 'Глубокое понимание hooks', 'completed', 'high', '2026-01-15', '2026-02-28', 100),
             (2, 2, 'Пройти курс по Node.js', 'Изучить создание REST API', 'in_progress', 'medium', '2026-02-01', '2026-04-15', 60),
             (2, 3, 'Похудеть на 10 кг', 'Правильное питание и тренировки', 'in_progress', 'high', '2026-01-01', '2026-06-01', 35),
             (2, 3, 'Начать бегать', 'Бег 3 раза в неделю', 'completed', 'medium', '2026-01-01', '2026-03-01', 100),
             (2, 4, 'Накопить на отпуск', 'Отложить 100000 рублей', 'in_progress', 'high', '2026-01-01', '2026-07-01', 45),
             (2, 5, 'Выучить английский до B2', 'Заниматься с репетитором', 'in_progress', 'high', '2026-01-01', '2026-12-31', 25),
             (2, 6, 'Посетить Японию', 'Спланировать поездку на 2 недели', 'planned', 'medium', '2026-06-01', '2026-09-01', 0)`
        );
        console.log('✓ Цели созданы');

        // Подцели
        await connection.query(
            `INSERT INTO subgoals (goal_id, title, is_completed) VALUES
             (1, 'Спроектировать базу данных', TRUE),
             (1, 'Реализовать backend API', TRUE),
             (1, 'Создать frontend интерфейс', TRUE),
             (1, 'Настроить аутентификацию', TRUE),
             (1, 'Добавить визуализацию статистики', FALSE),
             (1, 'Провести тестирование', FALSE),
             (3, 'Изучить useState и useEffect', TRUE),
             (3, 'Разобраться с useContext', TRUE),
             (3, 'Научиться создавать custom hooks', TRUE),
             (5, 'Перейти на правильное питание', TRUE),
             (5, 'Добавить кардио тренировки', TRUE),
             (5, 'Добавить силовые тренировки', FALSE),
             (5, 'Пить 2 литра воды в день', TRUE)`
        );
        console.log('✓ Подцели созданы');

        console.log('\n✅ Настройка завершена успешно!\n');
        console.log('📋 Данные для входа:');
        console.log('   Администратор: admin@webtracker.com / Test123!');
        console.log('   Пользователь: ivan@test.com / Test123! (с данными)');
        console.log('   Пользователь: maria@test.com / Test123! (пустой)');
        console.log('   Заблокирован: petr@test.com / Test123!');

    } catch (error) {
        console.error('❌ Ошибка:', error.message);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

setup();
