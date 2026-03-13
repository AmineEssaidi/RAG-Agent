# Advanced RAG Agent (LangChain + Groq)

🚀 **Production-Ready Retrieval-Augmented Generation System**

A sophisticated RAG web application with **10 advanced features**: query history, performance analytics, strategy comparison, knowledge base management, multi-format exports, and comprehensive monitoring.

**[📖 View Full Documentation →](README_FULL.md)**

![Status](https://img.shields.io/badge/Status-Production%20Ready-green?style=flat-square)
![Features](https://img.shields.io/badge/Features-10%20Enhancements-blue?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square)

---

## Quick Start (30 seconds)

```bash
# 1. Setup
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

# 2. Configure
cp .env.example .env
# Edit .env with your GROQ_API_KEY

# 3. Run
uvicorn app.main:app --reload

# 4. Open
# Browser: http://127.0.0.1:8000
```

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | FastAPI 0.116+ |
| **RAG Orchestration** | LangChain 0.3+ |
| **LLM** | Groq API (llama-3.3-70b) |
| **Vector DB** | Chroma 1.0+ |
| **Embeddings** | sentence-transformers (384-dim) |
| **Frontend** | Vanilla JS + CSS |

---

## Features at a Glance

### Core RAG Engine
- ✅ **3 Strategies**: Two-Step, Agentic, Hybrid
- ✅ **Semantic Search**: 384-dimensional embeddings
- ✅ **Grounding Validation**: Automatic hallucination detection
- ✅ **Multiple Input Formats**: PDF, TXT, Markdown, URLs

### Advanced Features (10 Enhancements)
- 📚 **Knowledge Base Manager** - Inspect, search, delete sources
- 📜 **Query History** - Persistent storage with metadata
- 📊 **Performance Dashboard** - Real-time metrics & latency tracking
- ⚡ **Strategy Comparison** - Run same query 3 ways side-by-side
- 📤 **Batch Upload** - Index multiple files simultaneously
- 📋 **Export Capability** - JSON, Markdown, HTML formats
- 📝 **Citation Generation** - APA, MLA, Chicago formats
- 🔍 **Document Search** - Semantic search within KB
- 💾 **Persistent Storage** - All data backed by Chroma
- ⚙️ **System Config** - View and optimize parameters

---

## 6-Tab Interface

| Tab | Purpose |
|-----|---------|
| 🤖 **RAG Query** | Index documents, ask questions, view results |
| 📚 **Knowledge Base** | Manage sources, search, view stats |
| 📜 **History** | Browse past queries, export, favorites |
| ⚡ **Compare** | Run query on all 3 strategies |
| 📊 **Performance** | Real-time metrics, latency breakdown |
| ⚙️ **Settings** | System configuration display |

---

## Usage Examples

### Index a Document
1. Go to **RAG Query** tab
2. Upload PDF/TXT/Markdown file or paste URL
3. Click Index → Status shows chunk count

### Ask a Question
1. Enter query in search box
2. Select strategy (Two-Step recommended)
3. Click "Generate Answer"
4. View answer, sources, and metrics

### Compare Strategies
1. Go to **Compare** tab
2. Enter a query
3. See results from all 3 strategies
4. View best strategy recommendation

### Check Performance
1. Go to **Performance** tab
2. View total queries, response times, quality metrics
3. See latency breakdown (embedding, retrieval, generation)
4. Compare performance by strategy

---

## API Endpoints (18 Total)

### Indexing (3)
- `POST /api/index` - Upload file
- `POST /api/index/url` - Index from URL
- `POST /api/index/text` - Index raw text

### Querying (1)
- `POST /api/query` - Generate RAG answer

### Knowledge Base (5)
- `GET /api/kb/stats` - Database statistics
- `GET /api/kb/sources` - List all sources
- `GET /api/kb/search` - Search documents
- `DELETE /api/kb/source/{name}` - Delete source
- `DELETE /api/kb/clear` - Clear database

### History (5)
- `GET /api/history` - Retrieve queries
- `POST /api/history/favorite/{timestamp}` - Toggle favorite
- `DELETE /api/history/{timestamp}` - Delete entry
- `DELETE /api/history` - Clear all
- `GET /api/history/export/{format}` - Export (JSON/MD/CSV)

### Performance (3)
- `GET /api/performance/stats` - Aggregated stats
- `GET /api/performance/latency` - Latency distribution
- `DELETE /api/performance/clear` - Reset metrics

### Advanced (4)
- `POST /api/compare/strategies` - Compare 3 strategies
- `POST /api/export/answer` - Export answer
- `GET /api/settings/config` - System config
- `GET /health` - Health check

---

## Configuration

### Environment Variables

```env
# Required
GROQ_API_KEY=gsk_YOUR_KEY

# Optional (defaults shown)
GROQ_MODEL=llama-3.3-70b-versatile
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
CHUNK_SIZE=900
CHUNK_OVERLAP=150
MAX_CONTEXT_CHUNKS=6
```

### Optimization Presets

**Fast Mode** (3-sec queries):
```env
CHUNK_SIZE=500
MAX_CONTEXT_CHUNKS=3
```

**Quality Mode** (high accuracy):
```env
CHUNK_SIZE=1000
MAX_CONTEXT_CHUNKS=8
```

**Large Docs Mode**:
```env
CHUNK_SIZE=1500
CHUNK_OVERLAP=250
```

---

## Performance

| Metric | Time |
|--------|------|
| Query Embedding | 100-200ms |
| Semantic Retrieval | 50-150ms |
| LLM Generation | 1.5-5s |
| **Total Response** | **~3-5s** |

---

## File Structure

```
RAG-Agent/
├── app/
│   ├── main.py              # FastAPI (18 endpoints)
│   ├── rag/
│   │   ├── service.py       # RAG strategies
│   │   ├── indexing.py      # Document processing
│   │   ├── vector_store.py  # Chroma wrapper
│   │   ├── history.py       # Query history
│   │   ├── kb_manager.py    # KB operations
│   │   ├── performance.py   # Metrics
│   │   └── export_utils.py  # Export logic
│   └── static/
│       ├── index.html       # UI (470 lines)
│       ├── styles.css       # Styling
│       ├── tabs.css         # Component styles
│       ├── app.js           # Logic
│       └── tabs.js          # Tab handlers
├── data/
│   ├── vector_store/        # Chroma DB
│   ├── query_history.jsonl  # Query history
│   └── performance_metrics.jsonl
├── .env                     # Configuration
├── requirements.txt
├── README.md                # This file
└── README_FULL.md           # Detailed docs
```

---

## Troubleshooting

### Server won't start?
```bash
# Install missing package
pip install langchain_chroma

# Verify .env has GROQ_API_KEY
```

### Slow responses?
```env
# Reduce chunks and contexts
CHUNK_SIZE=600
MAX_CONTEXT_CHUNKS=4
```

### No results found?
1. Check Knowledge Base tab - verify documents indexed
2. Try searching manually
3. Add more documents to knowledge base
4. Check grounding score (low = insufficient context)

---

## Next Steps

1. **[Read Full Documentation](README_FULL.md)** - 4,000+ lines of detailed docs
2. **Start Indexing** - Upload documents via browser
3. **Try All Strategies** - Compare Two-Step, Agentic, Hybrid
4. **Monitor Performance** - Check Performance tab
5. **Export Results** - Download query history

---

## Example cURL Requests

```bash
# Create RAG query
curl -X POST http://127.0.0.1:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"query":"What is X?","strategy":"hybrid","top_k":5}'

# Get KB stats
curl http://127.0.0.1:8000/api/kb/stats

# Export history
curl http://127.0.0.1:8000/api/history/export/json -o history.json

# Index URL
curl -X POST http://127.0.0.1:8000/api/index/url \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/article"}'
```

---

## Key Highlights

✨ **Production Quality** - Error handling, logging, persistence  
⚡ **Fast** - 3-5s typical response time  
🎯 **Accurate** - Hybrid strategy with grounding validation  
📊 **Observable** - Full performance metrics & analytics  
🔒 **Safe** - Data stays on your machine  
🛠️ **Extensible** - Easy to add new strategies or formats  

---

## License

[Your License]

---

## Support

- **Full Docs**: [README_FULL.md](README_FULL.md)
- **Config Issues**: Check `.env` file and `GROQ_API_KEY`
- **API Questions**: See API Reference section in README_FULL.md
- **Performance**: Tune `CHUNK_SIZE` and strategy in README_FULL.md

---

**Built with ❤️ using LangChain + Groq**  
*Last Updated: March 13, 2026 | Status: Production Ready ✅*
