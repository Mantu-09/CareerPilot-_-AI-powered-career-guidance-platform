@echo off
echo Starting all CareerPilot Backend Services...
echo.

cd /d "%~dp0"

echo [1/10] Starting Auth Service (port 3001)...
start /B "" node "backend\auth-service\dist\index.js" > nul 2>&1
timeout /t 2 /nobreak > nul

echo [2/10] Starting Study Planner Service (port 3002)...
start /B "" node "backend\study-planner-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [3/10] Starting Assessment Service (port 3003)...
start /B "" node "backend\assessment-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [4/10] Starting Papers Service (port 3004)...
start /B "" node "backend\papers-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [5/10] Starting Contact Service (port 3005)...
start /B "" node "backend\contact-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [6/10] Starting Chatbot Service (port 3006)...
start /B "" node "backend\chatbot-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [7/10] Starting College Service (port 3007)...
start /B "" node "backend\college-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [8/10] Starting Counselor Service (port 3008)...
start /B "" node "backend\counselor-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [9/10] Starting Accommodation Service (port 3009)...
start /B "" node "backend\accommodation-service\dist\index.js" > nul 2>&1
timeout /t 1 /nobreak > nul

echo [10/10] Starting Teacher Service (port 3010)...
start /B "" node "backend\teacher-service\dist\index.js" > nul 2>&1
timeout /t 3 /nobreak > nul

echo.
echo All services launch attempted. Checking ports...
echo.

netstat -ano | findstr "LISTENING" | findstr /R ":300[0-9] :3010"

echo.
echo Done!
