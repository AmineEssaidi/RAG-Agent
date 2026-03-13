@echo off
REM Query RAG System Script
REM Interactive commandline interface for querying the RAG system

echo.
echo ========================================
echo Advanced RAG Agent - Query Interface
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
echo Launching interactive query interface...
echo.

python << 'EOF'
import json
from app.rag.service import RAGService

service = RAGService()

print("Interactive RAG Query Interface")
print("=" * 50)
print("Strategies: 1=Two-Step, 2=Agentic, 3=Hybrid")
print("Type 'quit' to exit")
print("=" * 50)
print()

while True:
    query = input("Ask a question: ").strip()
    
    if query.lower() == 'quit':
        break
    
    if not query:
        print("Please enter a valid query.\n")
        continue
    
    strategy_choice = input("Strategy (1/2/3, default=3): ").strip() or "3"
    
    strategies = {
        "1": "two_step",
        "2": "agentic", 
        "3": "hybrid"
    }
    
    strategy = strategies.get(strategy_choice, "hybrid")
    
    top_k_input = input("Top-K sources (1-20, default=5): ").strip() or "5"
    try:
        top_k = max(1, min(20, int(top_k_input)))
    except:
        top_k = 5
    
    print("\nGenerating response...\n")
    
    try:
        result = service.query(query, top_k=top_k, strategy=strategy)
        
        print("=" * 50)
        print("ANSWER:")
        print("=" * 50)
        print(result.answer)
        print()
        print("=" * 50)
        print(f"METRICS: Retrieved {result.retrieval_count} sources | Groundedness: {result.groundedness_score}")
        print("=" * 50)
        
        if result.sources:
            print("\nSOURCES:")
            for i, source in enumerate(result.sources, 1):
                score = f"{source.score:.4f}" if source.score else "n/a"
                print(f"\n[{i}] Source: {source.source} (score: {score})")
                print(f"    {source.content[:200]}...")
        
        print("\n" + "=" * 50 + "\n")
        
    except Exception as e:
        print(f"Error: {e}\n")

print("\nGoodbye!")
EOF

pause
