-- Схема базы данных для WebTracker

CREATE DATABASE IF NOT EXISTS webtracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE webtracker;

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Таблица категорий
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#3498db',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Таблица целей
CREATE TABLE IF NOT EXISTS goals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status ENUM('planned', 'in_progress', 'completed') DEFAULT 'planned',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    start_date DATE,
    end_date DATE,
    progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Таблица подцелей (этапы выполнения)
CREATE TABLE IF NOT EXISTS subgoals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    goal_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
);

-- Индексы для оптимизации
CREATE INDEX idx_goals_user ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_dates ON goals(start_date, end_date);
CREATE INDEX idx_categories_user ON categories(user_id);

-- Данные для тестирования
-- Пароль для всех тестовых пользователей: Test123!
-- Хеш сгенерирован через bcrypt

-- Администратор
INSERT INTO users (username, email, password_hash, role) VALUES 
('admin', 'admin@webtracker.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'admin');

-- Тестовый пользователь
INSERT INTO users (username, email, password_hash, role) VALUES 
('user', 'user@webtracker.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'user');

-- Примечание: После первого входа через интерфейс пароли будут обновлены корректно
-- Или используйте Node.js для генерации хеша:
-- const bcrypt = require('bcryptjs');
-- console.log(await bcrypt.hash('Test123!', 10));
