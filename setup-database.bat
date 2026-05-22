@echo off
chcp 65001 >nul
echo ╔═══════════════════════════════════════════════╗
echo ║     WebTracker - Настройка БД                 ║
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

echo.
echo [!] Внимание: Это удалит существующую БД webtracker!
echo.
pause

echo.
echo [✓] Настройка базы данных...
echo.

call npm run setup

echo.
echo ╔═══════════════════════════════════════════════╗
echo ║     База данных готова!                       ║
echo ║     admin@webtracker.com / Test123!           ║
echo ║     user@webtracker.com / Test123!            ║
echo ╚═══════════════════════════════════════════════╝
echo.

pause
