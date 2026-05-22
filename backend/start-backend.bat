@echo off
chcp 65001 >nul
echo ╔═══════════════════════════════════════════════╗
echo ║     WebTracker - Запуск Backend               ║
echo ╚═══════════════════════════════════════════════╝
echo.

cd /d "%~dp0"
cd backend

if not exist "node_modules" (
    echo [!] Установка зависимостей...
    call npm install
)

if not exist ".env" (
    echo [!] Создание .env файла...
    copy .env.example .env
    echo [✓] Отредактируйте backend\.env с вашими данными БД
    echo.
    pause
)

echo [✓] Запуск сервера...
echo [i] API доступен на http://localhost:5000
echo.

call npm run dev

pause
