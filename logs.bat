@echo off
REM View Logs Script
REM Display interaction logs from the RAG system

echo.
echo ========================================
echo Advanced RAG Agent - View Logs
echo ========================================
echo.

REM Check if logs exist
if not exist data\interaction_logs.jsonl (
    echo No logs found yet. Run some queries first!
    pause
    exit /b 0
)

REM Check if .venv exists
if not exist .venv\ (
    echo ERROR: Virtual environment not found!
    echo Please run: install.bat
    pause
    exit /b 1
)

call .venv\Scripts\activate.bat

echo.
echo Recent interactions:
echo.

python << 'EOF'
import json
from pathlib import Path

log_path = Path("data/interaction_logs.jsonl")

if not log_path.exists():
    print("No logs found.")
else:
    with log_path.open() as f:
        logs = [json.loads(line) for line in f]
    
    print(f"Total interactions: {len(logs)}\n")
    print(f"{'Timestamp':<30} {'Strategy':<12} {'Query':<40} {'Groundedness':<12}")
    print("-" * 96)
    
    for log in logs[-20:]:  # Show last 20
        timestamp = log['timestamp'][:19]
        strategy = log['strategy']
        query = log['query'][:38]
        groundedness = f"{log['groundedness_score']:.4f}" if log['groundedness_score'] else "N/A"
        print(f"{timestamp:<30} {strategy:<12} {query:<40} {groundedness:<12}")

EOF

echo.
echo.
echo Options:
echo 1 - Export logs to CSV
echo 2 - Clear logs
echo Q - Quit
echo.

set /p choice="Enter choice: "

if /i "%choice%"=="1" (
    python << 'EOF'
import json
import csv
from pathlib import Path

log_path = Path("data/interaction_logs.jsonl")
csv_path = Path("data/interaction_logs.csv")

if log_path.exists():
    with log_path.open() as f:
        logs = [json.loads(line) for line in f]
    
    with csv_path.open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=logs[0].keys())
        writer.writeheader()
        writer.writerows(logs)
    
    print(f"✓ Exported {len(logs)} logs to {csv_path}")
else:
    print("No logs found.")
EOF
) else if /i "%choice%"=="2" (
    echo.
    echo WARNING: This will delete all logs!
    set /p confirm="Are you sure? (yes/no): "
    if /i "%confirm%"=="yes" (
        del data\interaction_logs.jsonl
        echo ✓ Logs cleared
    ) else (
        echo Cancelled
    )
)

echo.
pause
