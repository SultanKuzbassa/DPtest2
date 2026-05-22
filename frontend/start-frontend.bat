@echo off
chcp 65001 >nul
echo ╔═══════════════════════════════════════════════╗
echo ║     WebTracker - Запуск Frontend              ║
echo ╚═══════════════════════════════════════════════╝
echo.

cd /d "%~dp0"
cd frontend

if not exist "node_modules" (
    echo [!] Установка зависимостей...
    call npm install
)

echo [✓] Запуск React приложения...
echo [i] Откройте http://localhost:3000
echo.

call npm start

pause
