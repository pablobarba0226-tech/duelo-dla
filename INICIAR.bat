@echo off
echo.
echo  ╔══════════════════════════════════════╗
echo  ║     DUELO DLA — Iniciando...         ║
echo  ╚══════════════════════════════════════╝
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo  ERROR: Node.js no está instalado.
    echo  Descárgalo en: https://nodejs.org
    pause
    exit /b
)

cd /d "%~dp0"

if not exist "node_modules" (
    echo  Instalando dependencias por primera vez...
    npm install
    echo.
)

echo  Abriendo navegador...
start "" http://localhost:3000

node server.js
pause
