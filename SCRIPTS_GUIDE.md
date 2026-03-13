# 📋 RAG Agent Scripts & Batch Files Guide

All scripts are located in the root directory: `c:\Users\amine\Desktop\2024 backup\AI Website\RAG-Agent\`

---

## 🚀 Quick Start

### First Time Setup
```bash
1. Double-click: install.bat
2. Check .env has your GROQ_API_KEY
3. Double-click: start.bat
4. Open: http://127.0.0.1:8000
```

---

## 📁 Available Scripts

### 1️⃣ **install.bat** — Initial Setup
**Purpose:** Creates virtual environment and installs all dependencies

**What it does:**
- Creates `.venv` directory (if needed)
- Upgrades pip
- Installs all packages from `requirements.txt`

**When to use:**
- First time setup
- After updating `requirements.txt`
- If dependencies are missing

**Run:**
```bash
Double-click install.bat
```

**Output:**
```
✓ Virtual environment created successfully.
✓ Installation completed successfully!
```

---

### 2️⃣ **start.bat** — Launch Web Server
**Purpose:** Starts the FastAPI development server

**What it does:**
- Activates virtual environment
- Verifies app configuration
- Starts server on `http://127.0.0.1:8000`
- Auto-reloads on code changes

**When to use:**
- Daily operation
- Web interface access
- API access

**Run:**
```bash
Double-click start.bat
```

**Output:**
```
✓ App loaded successfully
✓ Title: Advanced LangChain + Groq RAG Agent

Starting FastAPI Server...

Server will be available at:
👉 http://127.0.0.1:8000

Press Ctrl+C to stop the server
```

**Then open:** http://127.0.0.1:8000

---

### 3️⃣ **test.bat** — System Verification
**Purpose:** Runs end-to-end tests of all RAG strategies

**What it does:**
- Tests indexing with sample document
- Tests Two-Step RAG strategy
- Tests Agentic RAG strategy
- Tests Hybrid RAG strategy
- Verifies monitoring/logging

**When to use:**
- After setup to verify everything works
- Troubleshooting issues
- After configuration changes

**Run:**
```bash
Double-click test.bat
```

**Output:**
```
=== TEST 1: Indexing ===
✓ Successfully indexed 1 chunks

=== TEST 2: Two-Step RAG ===
✓ Retrieved 1 sources
✓ Groundedness score: 0.6

=== TEST 3: Agentic RAG ===
✓ Retrieved 1 sources (agentic decided relevance)

=== TEST 4: Hybrid RAG ===
✓ Retrieved 1 sources
✓ Groundedness score: 0.3582

=== TEST 5: Monitoring & Logging ===
✓ Logged 3 interactions
✓ Latest log: hybrid strategy, groundedness=0.3582

=== ALL TESTS PASSED ===
```

---

### 4️⃣ **index.bat** — Document Indexing Tool
**Purpose:** Interactive CLI for indexing documents

**What it does:**
- Menu-driven interface
- Index local files (PDF, TXT, MD)
- Index web pages (URLs)
- Index raw text pasted from clipboard

**When to use:**
- Adding new documents to knowledge base
- Bulk indexing workflow
- Programmatic indexing

**Run:**
```bash
Double-click index.bat
```

**Menu:**
```
Select indexing method:
1 - Index a file (PDF, TXT, MD)
2 - Index a URL (web page)
3 - Index raw text

Enter choice (1-3):
```

**Example #1: Index a PDF**
```
Enter choice (1-3): 1
Enter file path: C:\docs\my_document.pdf
✓ Successfully indexed 12 chunks
```

**Example #2: Index a Website**
```
Enter choice (1-3): 2
Enter URL: https://example.com/article
✓ Successfully indexed 5 chunks
```

**Example #3: Index Raw Text**
```
Enter choice (1-3): 3
Enter source label (default: manual_input): my_knowledge
Enter your text below. End with a blank line then Ctrl+Z:

The RAG system has three components...
[Ctrl+Z]

✓ Successfully indexed 2 chunks
```

---

### 5️⃣ **query.bat** — Interactive Query Interface
**Purpose:** Commandline interface for querying the RAG system

**What it does:**
- Interactive shell for asking questions
- Choose RAG strategy per query
- Adjust top-k sources
- View answers + sources + metrics
- Real-time responses

**When to use:**
- Testing queries without web interface
- Batch testing
- Debugging

**Run:**
```bash
Double-click query.bat
```

**Example Session:**
```
Interactive RAG Query Interface
==================================================
Strategies: 1=Two-Step, 2=Agentic, 3=Hybrid
Type 'quit' to exit
==================================================

Ask a question: What is the indexing pipeline?
Strategy (1/2/3, default=3): 3
Top-K sources (1-20, default=5): 5

Generating response...

==================================================
ANSWER:
==================================================
The indexing pipeline transforms raw content into
searchable vector representations through four stages...

==================================================
METRICS: Retrieved 1 sources | Groundedness: 0.6
==================================================

SOURCES:

[1] Source: manual_input (score: 0.7234)
    The indexing pipeline is the first phase of RAG
    systems. It consists of: 1. Document Loading...

Ask a question: quit
Goodbye!
```

---

### 6️⃣ **logs.bat** — Interaction Log Viewer
**Purpose:** View and manage interaction logs

**What it does:**
- Display recent interactions
- Export logs to CSV
- Clear logs (with confirmation)
- View statistics

**When to use:**
- Monitoring query performance
- Analytics and reporting
- Troubleshooting

**Run:**
```bash
Double-click logs.bat
```

**Display:**
```
Recent interactions:

Total interactions: 15

Timestamp                 Strategy     Query                  Groundedness
────────────────────────────────────────────────────────
2026-03-13T15:42:30      hybrid       what is indexing pipa  0.6000
2026-03-13T15:43:15      two_step     what is document loa   0.5500
...
```

**Menu Options:**
```
Options:
1 - Export logs to CSV
2 - Clear logs
Q - Quit
```

---

### 7️⃣ **manager.bat** — Central Control Hub
**Purpose:** Menu-driven manager for all operations

**What it does:**
- Central hub with all scripts
- View configuration
- Open browser
- No need to remember individual scripts

**When to use:**
- Daily operations
- Complete system management
- New users

**Run:**
```bash
Double-click manager.bat
```

**Menu:**
```
========================================
   Advanced RAG Agent - Control Hub
========================================

1 - Install dependencies (install.bat)
2 - Start web server (start.bat)
3 - Test system (test.bat)
4 - Index documents (index.bat)
5 - Query interface (query.bat)
6 - View logs (logs.bat)
7 - View configuration
8 - Open browser (http://127.0.0.1:8000)
Q - Quit

Select option:
```

---

## 🔧 Typical Workflows

### Workflow 1: Initial Setup
```
1. install.bat      → Setup environment
2. start.bat        → Start server
3. test.bat         → Verify everything works
4. [open browser]   → Use web interface
```

### Workflow 2: Daily Use (Web)
```
1. start.bat        → Start server
2. [open browser]   → http://127.0.0.1:8000
3. [upload docs]    → Index Knowledge section
4. [ask questions]  → Ask with RAG section
5. [Ctrl+C]         → Stop server
```

### Workflow 3: CLI Operations
```
1. manager.bat              → Open hub
2. Select 5 (query)         → Use CLI
3. Ask questions            → Batch testing
4. Select 6 (logs)          → View results
```

### Workflow 4: Batch Indexing
```
1. manager.bat              → Open hub
2. Select 4 (index)         → Multiple times
3. Index file1              → Document 1
4. Index file2              → Document 2
5. Index URL                → Web page
6. Select 5 (query)         → Test queries
```

---

## 📊 Environment Variables (.env)

These are automatically loaded. Edit `.env` to customize:

```env
# Required - Get from https://console.groq.com
GROQ_API_KEY=gsk_your_key_here

# LLM Model
GROQ_MODEL=llama-3.3-70b-versatile

# Embeddings
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# Vector Database
CHROMA_COLLECTION=rag_knowledge
VECTOR_DB_DIR=./data/vector_store

# Chunking (tune for your domain)
CHUNK_SIZE=900              # Characters per chunk
CHUNK_OVERLAP=150           # Overlap between chunks
MAX_CONTEXT_CHUNKS=6        # Max chunks in prompt
```

---

## 🐛 Troubleshooting

### "Virtual environment not found!"
```bash
→ Run: install.bat
```

### "Module not found" errors
```bash
→ Run: install.bat
→ Check .env has GROQ_API_KEY
```

### Server won't start on port 8000
```bash
→ Port 8000 already in use
→ Edit start.bat: change --port 8000 to --port 8001
```

### Slow first query
```bash
→ Normal - embeddings model loads first time (~30s)
→ Subsequent queries much faster
```

### "GROQ_API_KEY missing"
```bash
→ Edit .env
→ Add real GROQ_API_KEY from https://console.groq.com
```

---

## 📈 Performance Tips

### Faster Indexing
- Edit `.env`: Increase `CHUNK_SIZE` (900 → 1200)
- Results in fewer chunks to process

### Faster Queries
- Use `start.bat` then browser (fastest)
- Use `two_step` strategy (vs hybrid)
- Reduce `top_k` parameter (5 → 3)

### Better Quality
- Use `hybrid` strategy (slower but more accurate)
- Increase `MAX_CONTEXT_CHUNKS` (6 → 8)
- Ensure documents are well-indexed

---

## 📝 Log Locations

- **Interaction logs:** `data/interaction_logs.jsonl`
- **Vector data:** `data/vector_store/`
- **Uploaded files:** `data/uploads/`
- **Server logs:** Console output

---

## 🚨 Important Notes

1. **Keep .venv intact** — Don't delete or move it
2. **Back up vector data** — `data/vector_store/` contains indexed knowledge
3. **Keep GROQ_API_KEY private** — Don't share `.env` file
4. **Close server properly** — Press Ctrl+C in terminal (or close window)
5. **One server instance** — Don't run start.bat twice

---

## 📞 Quick Reference

| Task | Script |
|------|--------|
| Initial setup | `install.bat` |
| Start using | `start.bat` |
| Verify system | `test.bat` |
| Add documents | `index.bat` |
| Ask questions (CLI) | `query.bat` |
| View analytics | `logs.bat` |
| All-in-one menu | `manager.bat` |

---

**System Ready! 🎉 Use `manager.bat` to get started.**
