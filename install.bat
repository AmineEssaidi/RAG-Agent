@echo off
REM Install Requirements Script for Advanced RAG Agent
REM This script sets up the Python virtual environment and installs all dependencies

echo.
echo ========================================
echo Advanced RAG Agent - Installation Script
echo ========================================
echo.

REM Check if .venv exists
if exist .venv\ (
    echo Virtual environment already exists.
) else (
    echo Creating virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment
        pause
        exit /b 1
    )
    echo Virtual environment created successfully.
)

echo.
echo Activating virtual environment...
call .venv\Scripts\activate.bat

echo.
echo Upgrading pip...
python -m pip install --upgrade pip

echo.
echo Installing requirements...
pip install -r requirements.txt

if errorlevel 1 (
    echo ERROR: Failed to install requirements
    pause
    exit /b 1
)

echo.
echo ========================================
echo Installation completed successfully!
echo ========================================
echo.
echo Next steps:
echo 1. Edit .env file with your GROQ_API_KEY
echo 2. Run: start.bat
echo.
pause
