@echo off
setlocal enabledelayedexpansion
REM RAG Agent Manager Script
REM Central hub for all RAG operations

:menu
cls
echo.
echo ========================================
echo    Advanced RAG Agent - Control Hub
echo ========================================
echo.
echo 1 - Install dependencies
echo 2 - Start web server
echo 3 - Test system
echo 4 - Index documents
echo 5 - Query interface
echo 6 - View logs
echo 7 - View configuration
echo 8 - Open browser
echo Q - Quit
echo.

set /p choice="Select option: "

if /i "%choice%"=="1" (
    start "Install Dependencies" cmd /k "install.bat & pause & exit"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="2" (
    start "Start Web Server" cmd /k "start.bat"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="3" (
    start "Test System" cmd /k "test.bat & pause & exit"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="4" (
    start "Index Documents" cmd /k "index.bat & pause & exit"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="5" (
    start "Query Interface" cmd /k "query.bat & pause & exit"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="6" (
    start "View Logs" cmd /k "logs.bat & pause & exit"
    timeout /t 1 /nobreak
    goto menu
) else if /i "%choice%"=="7" (
    cls
    echo.
    echo Configuration (.env):
    echo.
    type .env
    echo.
    echo.
    pause
    goto menu
) else if /i "%choice%"=="8" (
    start http://127.0.0.1:8000
    echo Browser opened. Return to this window when done.
    pause
    goto menu
) else if /i "%choice%"=="Q" (
    echo Goodbye!
    timeout /t 1 /nobreak
    exit /b 0
) else (
    echo.
    echo Invalid choice! Please try again.
    echo.
    pause
    goto menu
)
