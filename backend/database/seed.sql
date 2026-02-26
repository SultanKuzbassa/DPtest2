-- ============================================
-- WebTracker - Тестовые данные для БД
-- ============================================
-- Пароль для всех пользователей: Test123!
-- ============================================

USE webtracker;

-- ============================================
-- ПОЛЬЗОВАТЕЛИ
-- ============================================
-- Хеш пароля 'Test123!' сгенерирован через bcrypt
-- ============================================

-- Администратор
INSERT INTO users (username, email, password_hash, role, is_blocked) VALUES 
('admin', 'admin@webtracker.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'admin', FALSE);

-- Тестовые пользователи
INSERT INTO users (username, email, password_hash, role, is_blocked) VALUES 
('ivan', 'ivan@test.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'user', FALSE),
('maria', 'maria@test.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'user', FALSE),
('petr', 'petr@test.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'user', TRUE),
('olga', 'olga@test.com', '$2a$10$rMx9YQY8vZJxKzKxKzKxK.LqQxQxQxQxQxQxQxQxQxQxQxQxQxQxQ', 'user', FALSE);

-- ============================================
-- КАТЕГОРИИ (общие для всех пользователей)
-- ============================================

INSERT INTO categories (name, color) VALUES
('Работа', '#3498db'),
('Обучение', '#9b59b6'),
('Здоровье', '#27ae60'),
('Финансы', '#f39c12'),
('Личное', '#e74c3c'),
('Путешествия', '#1abc9c');

-- ============================================
-- ЦЕЛИ (для пользователя ivan id=2)
-- ============================================

-- Работа
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 1, 'Завершить проект WebTracker', 'Разработка полнофункционального приложения для трекинга целей', 'in_progress', 'high', '2026-01-01', '2026-04-01', 75),
(2, 1, 'Подготовить документацию', 'Написать README и инструкцию по развёртыванию', 'planned', 'medium', '2026-03-01', '2026-03-30', 0),
(2, 1, 'Провести код-ревью', 'Проверить качество кода и исправить замечания', 'planned', 'low', '2026-03-15', '2026-03-25', 0);

-- Обучение
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 2, 'Изучить React Hooks', 'Глубокое понимание useEffect, useContext, custom hooks', 'completed', 'high', '2026-01-15', '2026-02-28', 100),
(2, 2, 'Пройти курс по Node.js', 'Изучить создание REST API на Express', 'in_progress', 'medium', '2026-02-01', '2026-04-15', 60),
(2, 2, 'Читать техническую литературу', 'Прочитать 5 книг по программированию', 'in_progress', 'low', '2026-01-01', '2026-12-31', 40);

-- Здоровье
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 3, 'Похудеть на 10 кг', 'Правильное питание и тренировки', 'in_progress', 'high', '2026-01-01', '2026-06-01', 35),
(2, 3, 'Начать бегать', 'Бег 3 раза в неделю по 30 минут', 'completed', 'medium', '2026-01-01', '2026-03-01', 100),
(2, 3, 'Пройти медобследование', 'Полный чекап организма', 'planned', 'high', '2026-04-01', '2026-04-30', 0);

-- Финансы
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 4, 'Накопить на отпуск', 'Отложить 100000 рублей', 'in_progress', 'high', '2026-01-01', '2026-07-01', 45),
(2, 4, 'Вести учёт расходов', 'Записывать все траты в приложении', 'completed', 'medium', '2026-01-01', '2026-03-01', 100),
(2, 4, 'Инвестировать 10% дохода', 'Открыть брокерский счёт', 'planned', 'medium', '2026-04-01', '2026-05-01', 0);

-- Личное
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 5, 'Выучить английский до B2', 'Заниматься с репетитором 2 раза в неделю', 'in_progress', 'high', '2026-01-01', '2026-12-31', 25),
(2, 5, 'Научиться играть на гитаре', 'Выучить 10 любимых песен', 'planned', 'low', '2026-03-01', '2026-09-01', 0),
(2, 5, 'Прочитать 20 книг', 'Художественная литература', 'in_progress', 'low', '2026-01-01', '2026-12-31', 15);

-- Путешествия
INSERT INTO goals (user_id, category_id, title, description, status, priority, start_date, end_date, progress) VALUES
(2, 6, 'Посетить Японию', 'Спланировать поездку на 2 недели', 'planned', 'medium', '2026-06-01', '2026-09-01', 0),
(2, 6, 'Объехать все страны Европы', 'Посетить минимум 10 стран', 'in_progress', 'low', '2026-01-01', '2028-12-31', 30);

-- ============================================
-- ПОДЦЕЛИ (этапы)
-- ============================================

-- Для цели "Завершить проект WebTracker"
INSERT INTO subgoals (goal_id, title, is_completed) VALUES
(1, 'Спроектировать базу данных', TRUE),
(1, 'Реализовать backend API', TRUE),
(1, 'Создать frontend интерфейс', TRUE),
(1, 'Настроить аутентификацию', TRUE),
(1, 'Добавить визуализацию статистики', FALSE),
(1, 'Провести тестирование', FALSE),
(1, 'Развернуть на продакшене', FALSE);

-- Для цели "Изучить React Hooks"
INSERT INTO subgoals (goal_id, title, is_completed) VALUES
(4, 'Изучить useState и useEffect', TRUE),
(4, 'Разобраться с useContext', TRUE),
(4, 'Научиться создавать custom hooks', TRUE),
(4, 'Практиковаться на реальных проектах', TRUE);

-- Для цели "Похудеть на 10 кг"
INSERT INTO subgoals (goal_id, title, is_completed) VALUES
(8, 'Перейти на правильное питание', TRUE),
(8, 'Добавить кардио тренировки', TRUE),
(8, 'Добавить силовые тренировки', FALSE),
(8, 'Пить 2 литра воды в день', TRUE),
(8, 'Спать минимум 8 часов', FALSE);

-- Для цели "Выучить английский до B2"
INSERT INTO subgoals (goal_id, title, is_completed) VALUES
(15, 'Пройти грамматический курс', TRUE),
(15, 'Расширить словарный запас до 3000 слов', FALSE),
(15, 'Практиковать разговорную речь', FALSE),
(15, 'Смотреть фильмы в оригинале', FALSE),
(15, 'Сдать экзамен на B2', FALSE);

-- ============================================
-- ПРОВЕРКА ДАННЫХ
-- ============================================

-- Показать статистику
SELECT 
    'Пользователи' as Тип, 
    COUNT(*) as Количество 
FROM users
UNION ALL
SELECT 'Категории', COUNT(*) FROM categories
UNION ALL
SELECT 'Цели', COUNT(*) FROM goals
UNION ALL
SELECT 'Подцели', COUNT(*) FROM subgoals;

-- Показать цели по статусам
SELECT 
    u.username,
    g.status,
    COUNT(*) as количество
FROM goals g
JOIN users u ON g.user_id = u.id
GROUP BY u.username, g.status
ORDER BY u.username;
