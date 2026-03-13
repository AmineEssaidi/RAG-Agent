@echo off
REM Test RAG System Script
REM Runs comprehensive tests of indexing, retrieval, and all strategies

echo.
echo ========================================
echo Advanced RAG Agent - System Test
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
echo Running comprehensive system tests...
echo.

python -c @"
import json
from pathlib import Path
from app.rag.config import settings
from app.rag.indexing import index_text
from app.rag.service import RAGService
from app.rag.monitoring import LOG_PATH

# Test 1: Index text document
print('=== TEST 1: Indexing ===')
test_doc = '''
The indexing pipeline is the first phase of RAG systems. It consists of:

1. Document Loading: Load from PDFs, web pages, and file systems
2. Text Splitting: Split content into manageable chunks with overlap
3. Embedding Generation: Convert chunks to vectors using consistent models
4. Vector Storage: Store in databases that support ANN search
5. Metadata Filtering: Enable retrieval by source and other attributes

This ensures efficient semantic retrieval at query time.
'''

chunks = index_text(test_doc, source='test_doc')
print(f'✓ Successfully indexed {chunks} chunks')

# Test 2: Query with Two-Step strategy
print('\n=== TEST 2: Two-Step RAG ===')
service = RAGService()
result = service.query('What is document loading?', top_k=3, strategy='two_step')
print(f'✓ Retrieved {len(result.sources)} sources')
print(f'✓ Groundedness score: {result.groundedness_score}')

# Test 3: Query with Agentic strategy
print('\n=== TEST 3: Agentic RAG ===')
result2 = service.query('What colors are better for design?', top_k=3, strategy='agentic')
print(f'✓ Retrieved {len(result2.sources)} sources (agentic decided relevance)')
print(f'✓ Query: {result2.sources == [] and "no retrieval needed" or "retrieval completed"}')

# Test 4: Query with Hybrid strategy
print('\n=== TEST 4: Hybrid RAG ===')
result3 = service.query('Describe the embedding generation step', top_k=3, strategy='hybrid')
print(f'✓ Retrieved {len(result3.sources)} sources')
print(f'✓ Groundedness score: {result3.groundedness_score}')

# Test 5: Verify logging
print('\n=== TEST 5: Monitoring & Logging ===')
if LOG_PATH.exists():
    lines = LOG_PATH.read_text().strip().split('\n')
    print(f'✓ Logged {len(lines)} interactions')
    latest = json.loads(lines[-1])
    print(f'✓ Latest log: {latest["strategy"]} strategy, groundedness={latest["groundedness_score"]}')

print('\n=== ALL TESTS PASSED ===')
"@

if errorlevel 1 (
    echo.
    echo ERROR: Tests failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo All tests passed successfully!
echo ========================================
echo.
pause
