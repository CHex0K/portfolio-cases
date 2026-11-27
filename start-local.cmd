@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Для запуска установите Node.js LTS: https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules\vite\bin\vite.js (
  call npm.cmd install
  if errorlevel 1 (
    echo Не удалось установить зависимости. Проверьте подключение к интернету.
    pause
    exit /b 1
  )
)
echo Сайт откроется в браузере. Для остановки нажмите Ctrl+C.
node node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5173 --open
pause
