const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const goalRoutes = require('./routes/goalRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

const app = express();
const PORT = 5000;


// Middleware
app.use(cors());
app.use(express.json());


// Авторизация пользователей
app.use('/api/auth', authRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/categories', categoryRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'WebTracker API работает'
    });
});


// Обработка неизвестных маршрутов
app.use((req, res) => {
    res.status(404).json({
        error: 'Маршрут не найден'
    });
});


app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});