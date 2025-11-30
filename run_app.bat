@echo off
cd /d "%~dp0"

echo ==========================================
echo Starting BBHC Theatre Integration Test
echo ==========================================

echo Starting Backend (Port 5000)...
start "BBHC Backend" cmd /k "cd BBHC-Theatre && python backend/main.py"

echo Starting Frontend (Port 8080)...
start "BBHC Frontend" cmd /k "cd BBHC-Theatre && python -m http.server 8080"

echo Waiting for services to start...
timeout /t 3 /nobreak >nul

echo Opening in browser...
start http://localhost:8080

echo.
echo Services started!
echo Frontend: http://localhost:8080
echo Backend:  http://localhost:5000
echo.
echo Press any key to exit this launcher (services will keep running)...
pause
