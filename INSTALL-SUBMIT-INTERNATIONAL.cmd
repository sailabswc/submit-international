@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title SubMIT International - Windows Setup

echo ========================================================
echo   SA-iLabs - SubMIT International - Build 001.1
echo   Windows CMD installer (no PowerShell required)
echo ========================================================
echo.
where node.exe >nul 2>&1 || (echo ERROR: Node.js is not installed. Install Node.js 20 LTS or later from https://nodejs.org/ & goto :fail)
where npm.cmd >nul 2>&1 || (echo ERROR: npm.cmd was not found. Repair your Node.js installation. & goto :fail)
for /f "tokens=1 delims=v" %%V in ('node -v') do set NODEVER=%%V
 echo Detected Node.js %NODEVER%
if not exist "submit-international-backend\package.json" (echo ERROR: Backend package not found. Extract the complete ZIP first. & goto :fail)
if not exist "submit-international-frontend\package.json" (echo ERROR: Frontend package not found. Extract the complete ZIP first. & goto :fail)

echo.
echo [1/4] Installing backend dependencies...
call npm.cmd ci --prefix "submit-international-backend"
if errorlevel 1 (echo ERROR: Backend dependency installation failed. & goto :fail)

echo.
echo [2/4] Installing frontend dependencies...
call npm.cmd ci --prefix "submit-international-frontend"
if errorlevel 1 (echo ERROR: Frontend dependency installation failed. & goto :fail)

echo.
echo [3/4] Preparing local environment files...
if not exist "submit-international-backend\.env" copy /y "submit-international-backend\.env.example" "submit-international-backend\.env" >nul
if not exist "submit-international-frontend\.env" copy /y "submit-international-frontend\.env.example" "submit-international-frontend\.env" >nul

echo.
echo [4/4] Building frontend...
call npm.cmd run build --prefix "submit-international-frontend"
if errorlevel 1 (echo ERROR: Frontend build failed. & goto :fail)

echo.
echo ========================================================
echo SETUP COMPLETE
echo Dependencies installed and frontend build completed.
echo Check submit-international-backend\.env for PostgreSQL
 echo credentials and configure PostgreSQL before launching.
echo Run START-SUBMIT-INTERNATIONAL.cmd to launch.
echo ========================================================
pause
exit /b 0
:fail
echo.
echo SETUP FAILED. Review the error above; no further steps were run.
pause
exit /b 1
