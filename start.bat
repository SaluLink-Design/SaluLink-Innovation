@echo off

echo Starting backend server...
cd backend
start "Backend Server" python main.py

timeout /t 5 /nobreak >nul

echo Starting frontend server...
cd ..
start "Frontend Server" npm run dev

echo.
echo Backend running on http://localhost:8000
echo Frontend running on http://localhost:3000
echo.
echo Close the terminal windows to stop the servers
pause

