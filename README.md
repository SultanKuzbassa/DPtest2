# WebTracker - Система трекинга целей

## Описание проекта

WebTracker - это полнофункциональное веб-приложение для постановки, отслеживания и визуализации прогресса достижения целей. Позволяет пользователям создавать цели разных категорий, отслеживать прогресс через подцели, анализировать статистику и визуализировать достижения.

## Технологический стек

### Backend (Server-side)
- **Node.js** - JavaScript runtime environment
- **Express.js** - веб-фреймворк для создания REST API
- **MySQL** - реляционная база данных
- **mysql2** - MySQL драйвер для Node.js
- **bcryptjs** - хеширование паролей
- **jsonwebtoken** - JWT-аутентификация
- **cors** - обработка CORS-запросов
- **dotenv** - управление переменными окружения
- **express-validator** - валидация входных данных

### Frontend (Client-side)
- **React** - JavaScript библиотека для создания пользовательских интерфейсов
- **React Router DOM** - роутинг для одностраничных приложений
- **Bootstrap** - CSS-фреймворк для стилизации
- **React Bootstrap** - Bootstrap компоненты для React
- **Chart.js** - библиотека для создания графиков и диаграмм
- **React ChartJS-2** - интеграция Chart.js с React
- **Axios** - HTTP-клиент для API-запросов
- **React Icons** - библиотека иконок
- **Date-fns** - утилиты для работы с датами

### База данных
- **MySQL 8.0+** - основная СУБД
- **utf8mb4** - кодировка поддержки Unicode

## Архитектура системы

### Общая архитектура
```
Frontend (React) <-> Backend (Node.js/Express) <-> MySQL Database
```

### Клиентская часть (Frontend)
- **React SPA** с использованием Router для навигации
- **Компонентный подход** с разделением на Layout, компоненты и страницы
- **Контекстная аутентификация** через AuthProvider
- **Реактивные графики** на основе Chart.js
- **Адаптивный дизайн** с Bootstrap

### Серверная часть (Backend)
- **RESTful API** архитектура
- **Middleware** для аутентификации и валидации
- **Пул соединений** с базой данных
- **Контроллеры** для обработки бизнес-логики
- **Маршрутизация** по модулям (auth, goals, categories, admin)

## Структура базы данных MySQL

### Таблицы и связи

#### 1. Пользователи (`users`)
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 2. Категории (`categories`)
```sql
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#3498db',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

#### 3. Цели (`goals`)
```sql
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
    progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);
```

#### 4. Подцели (`subgoals`)
```sql
CREATE TABLE subgoals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    goal_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
);
```

### Связи между таблицами
- `users` : `categories` (один-ко-многим) - каждый пользователь может иметь несколько категорий
- `users` : `goals` (один-ко-многим) - каждый пользователь может иметь несколько целей
- `categories` : `goals` (один-ко-многим) - каждая категория может содержать несколько целей
- `goals` : `subgoals` (один-ко-многим) - каждая цель может иметь несколько подцелей

### Индексы для оптимизации
```sql
CREATE INDEX idx_goals_user ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goals_dates ON goals(start_date, end_date);
CREATE INDEX idx_categories_user ON categories(user_id);
```

## API Эндпоинты

### Аутентификация
- `POST /api/auth/register` - регистрация пользователя
- `POST /api/auth/login` - вход в систему
- `POST /api/auth/logout` - выход из системы
- `GET /api/auth/profile` - профиль пользователя

### Цели
- `GET /api/goals` - получить все цели пользователя
- `GET /api/goals/:id` - получить конкретную цель
- `POST /api/goals` - создать новую цель
- `PUT /api/goals/:id` - обновить цель
- `DELETE /api/goals/:id` - удалить цель
- `GET /api/goals/stats` - получить статистику по целям

### Подцели
- `POST /api/goals/:id/subgoals` - добавить подцель
- `PUT /api/goals/:goalId/subgoals/:subgoalId` - обновить подцель
- `DELETE /api/goals/:goalId/subgoals/:subgoalId` - удалить подцель

### Категории
- `GET /api/categories` - получить все категории пользователя
- `POST /api/categories` - создать категорию
- `PUT /api/categories/:id` - обновить категорию
- `DELETE /api/categories/:id` - удалить категорию

### Администрирование
- `GET /api/admin/users` - получить всех пользователей
- `GET /api/admin/stats` - общая статистика системы

## Функционал постановки трекинга

### 1. Создание целей
Пользователь может создавать цели с указанием:
- Название и описание
- Приоритет (низкий, средний, высокий)
- Категория
- Даты начала и окончания
- Статус (планируется, в процессе, завершено)

### 2. Управление подцелями
Каждая цель может разбиваться на подцели (этапы выполнения):
- Заголовок подцели
- Статус выполнения (выполнено/не выполнено)
- Автоматическое обновление прогресса цели

### 3. Прогресс отслеживания
- Ручное обновление прогресса (0-100%)
- Автоматическое обновление при смене статуса подцелей
- Визуальное отображение прогресса
- Отслеживание сроков выполнения

### 4. Фильтрация и сортировка
Цели можно фильтровать по:
- Статусу
- Категории
- Приоритету
- Поиску по названию и описанию

Сортировка по:
- Дате создания
- Дате обновления
- Дате начала/окончания
- Прогрессу
- Приоритету

## Система визуализации прогресса

### Типы графиков и диаграмм

#### 1. Круговые диаграммы (Pie/Doughnut)
- Распределение целей по статусам
- Распределение по приоритетам
- Распределение по категориям

#### 2. Столбчатые диаграммы (Bar)
- Прогресс выполнения по целям
- Сравнение количества целей по категориям
- Динамика изменений во времени

#### 3. Статистические метрики
- Общее количество целей
- Завершенные цели
- Цели в процессе
- Просроченные цели
- Средний прогресс

### Визуальные компоненты
- **Прогресс-бары** для отображения индивидуального прогресса
- **Карточки статистики** с ключевыми показателями
- **Интерактивные графики** с возможностью наведения для деталей
- **Цветовая кодировка** по статусам и приоритетам

### Примеры визуализации
```javascript
// Данные для графика по статусам
const statusData = {
    labels: ['Планируются', 'В процессе', 'Завершены'],
    datasets: [{
        data: [countPlanned, countInProgress, countCompleted],
        backgroundColor: ['#95a5a6', '#3498db', '#27ae60']
    }]
};

// Прогресс по целям
const progressData = {
    labels: goalTitles,
    datasets: [{
        label: 'Прогресс (%)',
        data: goalProgress,
        backgroundColor: '#3498db'
    }]
};
```

## Установка и запуск

### Предварительные требования
- Node.js 16+
- MySQL 8.0+
- npm или yarn

### Шаги установки

1. **Клонирование репозитория**
```bash
git clone <repository-url>
cd WebTracker
```

2. **Настройка базы данных**
```bash
cd backend
npm install
copy .env.example .env
# Редактировать .env с данными БД
cd ..
cd frontend
npm install
```

3. **Запуск проекта**
```bash
# Запуск бэкенда
cd backend
npm run dev

# Запуск фронтенда (в отдельном терминале)
cd frontend
npm start
```

### Тестовые данные
После установки доступны тестовые пользователи:
- admin@webtracker.com / Test123! (администратор)
- user@webtracker.com / Test123! (обычный пользователь)

## Безопасность

- Хеширование паролей с использованием bcrypt
- JWT-токены для аутентификации
- Валидация входных данных
- CORS-настройки
- Защита от SQL-инъекций (параметризованные запросы)

## Масштабируемость

- Пул соединений с базой данных
- Модульная архитектура
- RESTful API дизайн
- Отдельные контроллеры для разных сущностей
- Middleware для разделения ответственности

