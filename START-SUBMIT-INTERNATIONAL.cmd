@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title SubMIT International - Launcher
if not exist "submit-international-backend\node_modules" (
 echo Dependencies missing. Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.
 pause
 exit /b 1
)
if not exist "submit-international-frontend\node_modules" (
 echo Frontend dependencies missing. Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.
 pause
 exit /b 1
)
if not exist "submit-international-backend\.env" (
 echo Backend .env missing. Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.
 pause
 exit /b 1
)
echo Starting SubMIT International backend...
start "SubMIT Backend" cmd /k "cd /d "%~dp0submit-international-backend" && npm.cmd start"
timeout /t 3 /nobreak >nul
echo Starting SubMIT International frontend...
start "SubMIT Frontend" cmd /k "cd /d "%~dp0submit-international-frontend" && npm.cmd run dev -- --host 127.0.0.1"
timeout /t 3 /nobreak >nul
start "" http://localhost:5173
echo.
echo Startup commands issued. Check both terminal windows for errors.
echo PostgreSQL must be installed, running, and configured in backend\.env.
echo Close the backend and frontend windows to stop the application.
exit /b 0
