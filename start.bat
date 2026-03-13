@echo off
REM Start Server Script for Advanced RAG Agent
REM This script starts the FastAPI development server

echo.
echo ========================================
echo Advanced RAG Agent - Starting Server
echo ========================================
echo.

REM Check if .venv exists
if not exist .venv\ (
    echo ERROR: Virtual environment not found!
    echo Please run: install.bat
    pause
    exit /b 1
)

echo Activating virtual environment...
call .venv\Scripts\activate.bat

echo.
echo Checking environment configuration...
python -c "from app.main import app; print('✓ App loaded successfully'); print('✓ Title: ' + app.title)"
if errorlevel 1 (
    echo ERROR: Failed to load app. Check your .env configuration.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Starting FastAPI Server...
echo ========================================
echo.
echo Server will be available at:
echo 👉 http://127.0.0.1:8000
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

pause
