@echo off
REM Index Documents Script
REM Provides an interactive way to index documents

echo.
echo ========================================
echo Advanced RAG Agent - Document Indexer
echo ========================================
echo.

REM Check if .venv exists
if not exist .venv\ (
    echo ERROR: Virtual environment not found!
    echo Please run: install.bat
    pause
    exit /b 1
)

call .venv\Scripts\activate.bat

echo.
echo Select indexing method:
echo 1 - Index a file (PDF, TXT, MD)
echo 2 - Index a URL (web page)
echo 3 - Index raw text
echo.

set /p choice="Enter choice (1-3): "

if "%choice%"=="1" (
    set /p filepath="Enter file path: "
    python -c "
from pathlib import Path
from app.rag.indexing import index_file
try:
    chunks = index_file(Path(r'%filepath%'))
    print(f'✓ Successfully indexed {chunks} chunks')
except Exception as e:
    print(f'✗ Error: {e}')
"
) else if "%choice%"=="2" (
    set /p url="Enter URL: "
    python -c "
from app.rag.indexing import index_url
try:
    chunks = index_url(r'%url%')
    print(f'✓ Successfully indexed {chunks} chunks')
except Exception as e:
    print(f'✗ Error: {e}')
"
) else if "%choice%"=="3" (
    set /p source="Enter source label (default: manual_input): "
    if "%source%"=="" set source=manual_input
    echo.
    echo Enter your text below. End with a blank line then Ctrl+Z:
    echo.
    python -c "
import sys
from app.rag.indexing import index_text
text = sys.stdin.read()
try:
    chunks = index_text(text, source=r'%source%')
    print(f'✓ Successfully indexed {chunks} chunks')
except Exception as e:
    print(f'✗ Error: {e}')
"
) else (
    echo Invalid choice!
)

echo.
pause
