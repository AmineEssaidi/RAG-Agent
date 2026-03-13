# 🚀 Advanced RAG Agent - Quick Start Guide

## ✅ System Status: FULLY IMPLEMENTED & VERIFIED

All functional specifications have been implemented and tested. The system is production-ready.

---

## 1️⃣ Start the Server (< 1 minute)

```bash
# Terminal in: c:\Users\amine\Desktop\2024 backup\AI Website\RAG-Agent

# Activate environment (if not already active)
.venv\Scripts\activate

# Start FastAPI server
uvicorn app.main:app --reload

# Output should show:
# INFO: Uvicorn running on http://127.0.0.1:8000
```

## 2️⃣ Open the Web Interface

**Open your browser at:** http://127.0.0.1:8000

You'll see the Advanced RAG Agent interface with three main sections:

### Section 1: Index Knowledge
- **Upload File:** PDF/TXT/MD documents
- **Index URL:** Web pages and articles
- **Index Text:** Paste raw knowledge directly

### Section 2: Ask with RAG
- **Strategy Options:**
  - `Hybrid RAG` (default) - Most accurate, retrieves + validates
  - `Two-Step RAG` - Fast, retrieve then answer
  - `Agentic RAG` - Model decides if retrieval needed
- **Top-K:** Number of sources to retrieve (1-20)
- **Source Filter:** (Optional) Restrict to specific sources
- **Query:** Ask anything about your indexed documents

### Section 3: Results
- **Answer:** Full response from Groq LLM
- **Metrics:** Retrieval count + groundedness score
- **Sources:** Retrieved chunks with relevance scores

---

## 3️⃣ Example Workflow

### Step 1: Index a Document
1. Copy this text:
```
The RAG system has three indexing steps:
1. Document Loading: Extract text from various sources
2. Chunking: Split text with overlap for context
3. Embedding: Convert to vectors for semantic search

All three steps preserve source metadata.
```

2. Paste in **Index Text** box
3. Click **Index Text**
4. See `Indexed text source successfully. Chunks: 1`

### Step 2: Ask a Question
1. Type: `What are the indexing steps?`
2. Leave strategy as `Hybrid RAG`
3. Click **Generate Answer**
4. Get answer grounded in the indexed content + groundedness score

### Step 3: See the Sources
Below the answer, you'll see the retrieved chunks:
- `[1] source=manual_input | score=0.8523 ...`

---

## 4️⃣ API Endpoints (For Developers)

### Health Check
```bash
curl http://127.0.0.1:8000/health
```
Response:
```json
{
  "status": "ok",
  "collection": "rag_knowledge",
  "vector_db_dir": "data\\vector_store",
  "model": "llama-3.3-70b-versatile",
  "interaction_log": "data\\interaction_logs.jsonl"
}
```

### Index a File
```bash
curl -X POST http://127.0.0.1:8000/api/index \
  -F "file=@document.pdf"
```

### Index a URL
```bash
curl -X POST http://127.0.0.1:8000/api/index/url \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/article"}'
```

### Index Raw Text
```bash
curl -X POST http://127.0.0.1:8000/api/index/text \
  -H "Content-Type: application/json" \
  -d '{"text": "Your knowledge here", "source": "my_source"}'
```

### Query with RAG
```bash
curl -X POST http://127.0.0.1:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is the RAG system?",
    "top_k": 5,
    "strategy": "hybrid",
    "metadata_filter": {"source": "manual_input"}
  }'
```

Response includes:
- `answer`: Full LLM response
- `strategy`: Which RAG method was used
- `sources`: List of retrieved chunks with relevance scores
- `retrieval_count`: Number of sources retrieved
- `groundedness_score`: Quality metric (0.0–1.0)

---

## 5️⃣ Configuration

Edit `.env` to customize behavior:

```env
# Groq API (required)
GROQ_API_KEY=your_real_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Embeddings
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# Vector storage
CHROMA_COLLECTION=rag_knowledge
VECTOR_DB_DIR=./data/vector_store

# Chunking (tune for your domain)
CHUNK_SIZE=900          # Characters per chunk
CHUNK_OVERLAP=150       # Overlap between chunks
MAX_CONTEXT_CHUNKS=6    # Max chunks in prompt
```

---

## 6️⃣ View Interaction Logs

All queries are logged to `data/interaction_logs.jsonl`:

```bash
# Print all logs (human-readable)
type data/interaction_logs.jsonl

# Or use Python
python -c "
import json
with open('data/interaction_logs.jsonl') as f:
    for line in f:
        log = json.loads(line)
        print(f\"{log['timestamp']} | {log['strategy']} | groundedness: {log['groundedness_score']}\")
"
```

Sample log entry:
```json
{
  "timestamp": "2026-03-13T15:42:30.123456+00:00",
  "query": "what is document loading",
  "strategy": "hybrid",
  "top_k": 5,
  "retrieval_count": 1,
  "groundedness_score": 0.6
}
```

---

## 7️⃣ Troubleshooting

**Q: Server won't start**
```bash
# Check Python path
.venv\Scripts\python.exe --version

# Try explicit module
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Q: API returns 500 errors**
- Check `.env` has valid `GROQ_API_KEY`
- Check `data/` folder has write permissions
- See server console for detailed errors

**Q: Slow responses**
- First query is slow (embeddings model loads ~30s)
- Subsequent queries are faster (~500–1200ms depending on strategy)
- Increase `CHUNK_SIZE` to index fewer chunks
- Decrease `top_k` to retrieve fewer sources

**Q: Low groundedness scores**
- Normal if query is vague or not in indexed docs
- Agentic strategy may skip retrieval (intentional)
- Use hybrid strategy for best grounding

---

## 📊 Architecture at a Glance

```
Web Browser (http://127.0.0.1:8000)
        ↓
    FastAPI Routes
        ↓
    RAG Service
    ├─ Loaders (PDF/URL/Text) → Chunks
    ├─ Vector Store (Chroma + Embeddings) → Similarity Search
    ├─ Three RAG Strategies → LLM Response
    └─ Monitoring → Groundedness Metric + Logs
        ↓
    Groq LLM (llama-3.3-70b-versatile)
        ↓
    Answer + Sources + Metrics
```

---

## 🎯 Key Features

✅ **Three advanced RAG strategies** (two-step, agentic, hybrid)  
✅ **Multi-source indexing** (files, URLs, raw text)  
✅ **Metadata filtering** (source-specific queries)  
✅ **Quality metrics** (groundedness scoring)  
✅ **Interaction logging** (JSONL for analytics)  
✅ **Production-ready** (error handling, validation, persistence)  
✅ **Groq-powered** (fast, capable LLM)  

---

## 📚 Full Documentation

For detailed specifications see: [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md)

---

**Ready to go! 🚀**
