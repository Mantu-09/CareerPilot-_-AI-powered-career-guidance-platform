@echo off
title CareerPilot Backend Services
echo.
echo ==========================================
echo   CareerPilot Backend Services Launcher
echo ==========================================
echo.
echo Starting all backend services...
echo.

cd /d "%~dp0"
PowerShell -ExecutionPolicy Bypass -File "start-backend.ps1"

echo.
echo Press any key to stop all services and exit...
pause > nul

echo.
echo Stopping all Node.js processes...
taskkill /F /IM node.exe > nul 2>&1
echo Done!
