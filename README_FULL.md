# Advanced RAG Agent - Complete Documentation

**Advanced Retrieval-Augmented Generation system** with LangChain, Groq API, and Chroma vector database. Features 10 comprehensive enhancements including query history, performance analytics, strategy comparison, knowledge base management, and multi-format export.

![Status](https://img.shields.io/badge/Status-Production%20Ready-green?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square)
![FastAPI](https://img.shields.io/badge/FastAPI-0.116%2B-teal?style=flat-square)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Setup & Installation](#setup--installation)
5. [Configuration](#configuration)
6. [Running the Application](#running-the-application)
7. [Usage Guide](#usage-guide)
8. [API Reference](#api-reference)
9. [UI Tabs & Features](#ui-tabs--features)
10. [Advanced Configuration](#advanced-configuration)
11. [Performance Notes](#performance-notes)
12. [Troubleshooting](#troubleshooting)
13. [Project Structure](#project-structure)

---

## Overview

This RAG system combines three retrieval and generation strategies to provide flexible, grounded answers from your knowledge base:

- **Two-Step RAG**: Retrieve relevant documents → Generate answer with context
- **Agentic RAG**: Agent decides whether retrieval is needed → Execute strategy
- **Hybrid RAG**: Retrieve → Draft answer → Validate → Refine if needed

### Key Capabilities

✅ **Document Indexing**: PDF, Text, Markdown, URLs  
✅ **Semantic Search**: 384-dimensional embeddings via HuggingFace  
✅ **Grounding Validation**: Detect hallucination risk automatically  
✅ **Query History**: Persistent storage with metadata  
✅ **Performance Analytics**: Track latency, quality, strategy effectiveness  
✅ **Strategy Comparison**: Run same query 3 ways side-by-side  
✅ **Export Capability**: JSON, Markdown, HTML with citations  
✅ **Knowledge Management**: Search, delete sources, clear database  
✅ **Batch Processing**: Upload multiple files at once  
✅ **Advanced Dashboard**: Real-time performance metrics  

---

## Features

### Core RAG Engine

| Strategy | Use Case | Speed | Accuracy |
|----------|----------|-------|----------|
| **Two-Step** | Standard retrieval-generation | Fast | Good |
| **Agentic** | Variable retrieval needs | Medium | Better |
| **Hybrid** | High accuracy required | Slower | Best |

### Enhancement Tiers

#### Tier 1: Knowledge Management
- 📚 **Knowledge Base Manager**: View indexed sources, statistics, storage usage
- 🔍 **Document Search**: Semantic search within indexed documents
- 🗑️ **Source Management**: Delete individual sources or clear entire database
- 📤 **Batch Upload**: Load multiple documents simultaneously
- 💾 **Persistent Storage**: All data backed by Chroma vector DB

#### Tier 2: Query Analytics
- 📜 **Query History**: Browse all past queries with metadata
- ⭐ **Favorites**: Mark important queries for quick reference
- 📊 **Export History**: Export queries in JSON, Markdown, or CSV
- 📈 **Performance Metrics**: Track query counts, latency, grounding scores
- ⚡ **Strategy Comparison**: Compare Three strategies on same query

#### Tier 3: Advanced Features
- 📋 **Answer Export**: Save answers in multiple formats
- 📝 **Citation Generation**: APA, MLA, Chicago format citations
- 🔍 **Grounding Validation**: Automatic hallucination risk assessment
- 📊 **Performance Dashboard**: Latency breakdown, strategy analytics
- ⚙️ **System Config**: View and manage system parameters

---

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (SPA)                           │
│          Tabbed Interface (6 sections)                      │
│  ┌──────┬──────┬─────────┬────────┬─────────┬─────────┐   │
│  │ Query│ K.B. │ History │Compare │Perf.   │Settings│   │
│  └──────┴──────┴─────────┴────────┴─────────┴─────────┘   │
└─────────────────────────────────────────────────────────────┘
           ↑                                    ↓
        HTTP/REST (18 Endpoints)
           ↓                                    ↑
┌─────────────────────────────────────────────────────────────┐
│                  FastAPI Backend                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Query Endpoint  │ History Mgmt │ KB Manager │ Export │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Performance    │ Comparison   │ Settings   │ Utils  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
           ↓                                    ↑
┌─────────────────────────────────────────────────────────────┐
│              LangChain + RAG Strategies                     │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Query → Embed → Retrieve → Generate → Ground     │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
           ↓                                    ↑
┌─────────────────────────────────────────────────────────────┐
│              Data Layer & Persistence                       │
│  ┌──────────────┬──────────────┬──────────────┐             │
│  │   Chroma     │   History    │ Performance  │             │
│  │  Vector DB   │   JSONL      │   JSONL      │             │
│  └──────────────┴──────────────┴──────────────┘             │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

**Indexing Pipeline:**
```
Document → PDF Parser → Text Splitter → Embedding Model → Chroma Store
    ↓
  File/URL/Text
    ↓
  Parse & Extract Content
    ↓
  Split into Chunks (900 tokens, 150 overlap)
    ↓
  Embed Each Chunk (384 dimensions)
    ↓
  Store in Chroma (persistent)
    ↓
  ✅ Ready for Retrieval
```

**Query Pipeline:**
```
User Query → Embed → Semantic Search → Retrieve Top-K → 
Select Strategy → Generate Answer → Validate Ground → 
Save History → Track Performance → Return Result
```

---

## Setup & Installation

### Prerequisites

- **Python**: 3.10 or higher
- **Virtual Environment**: Recommended
- **Groq API Key**: Required (get from [console.groq.com](https://console.groq.com))

### Step 1: Clone & Setup Environment

```bash
# Create virtual environment
python -m venv .venv

# Activate
# On Windows:
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

**Key Dependencies:**
- `fastapi>=0.116.0` - Web framework
- `langchain>=0.3.27` - RAG orchestration
- `langchain-groq>=0.2.5` - Groq integration
- `langchain-chroma>=0.2.0` - Vector store
- `chromadb>=1.0.15` - Vector database
- `sentence-transformers>=3.0.1` - Embeddings
- `pypdf>=5.1.0` - PDF parsing
- `python-dotenv>=1.0.1` - Environment config

### Step 3: Configure Environment

Create `.env` file from `.env.example`:

```bash
cp .env.example .env  # or copy manually
```

Edit `.env` with your settings:

```env
# Groq API Configuration
GROQ_API_KEY=gsk_YOUR_API_KEY_HERE
GROQ_MODEL=llama-3.3-70b-versatile

# Embedding Configuration
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# Vector Store Configuration
CHROMA_COLLECTION=rag_knowledge
VECTOR_DB_DIR=./data/vector_store

# Chunking Configuration
CHUNK_SIZE=900              # Tokens per chunk
CHUNK_OVERLAP=150           # Token overlap between chunks
MAX_CONTEXT_CHUNKS=6        # Max chunks to include in prompt
```

---

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GROQ_API_KEY` | - | **Required**: Your Groq API key |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | LLM model to use |
| `EMBEDDING_MODEL` | `sentence-transformers/all-MiniLM-L6-v2` | Embeddings model |
| `CHROMA_COLLECTION` | `rag_knowledge` | Collection name in Chroma |
| `VECTOR_DB_DIR` | `./data/vector_store` | Storage location for vectors |
| `CHUNK_SIZE` | `900` | Tokens per chunk |
| `CHUNK_OVERLAP` | `150` | Overlap between chunks |
| `MAX_CONTEXT_CHUNKS` | `6` | Max chunks in context |

### Tuning Recommendations

**For Large Documents:**
```env
CHUNK_SIZE=1500          # Larger chunks for more context
CHUNK_OVERLAP=250        # More overlap to prevent information loss
MAX_CONTEXT_CHUNKS=8     # Include more context
```

**For Fast Responses:**
```env
CHUNK_SIZE=500           # Smaller chunks
CHUNK_OVERLAP=50         # Minimal overlap
MAX_CONTEXT_CHUNKS=3     # Fewer chunks
```

**For High Accuracy:**
```env
CHUNK_SIZE=1000          # Balanced chunk size
CHUNK_OVERLAP=200        # Good coverage
MAX_CONTEXT_CHUNKS=8     # More context for validation
```

---

## Running the Application

### Development Mode

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Server starts at: **http://127.0.0.1:8000**

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Using Start Script (Windows)

```bash
start.bat
```

### Verify Server

```bash
# In another terminal
curl http://127.0.0.1:8000/health
# Should return: {"status":"healthy"}
```

---

## Usage Guide

### Initial Setup

1. **Open Application**: Navigate to `http://127.0.0.1:8000`
2. **Index Documents**: See "Knowledge Base Tab" below
3. **Ask Questions**: See "RAG Query Tab" below
4. **Analyze Results**: Use Compare, History, and Performance tabs

### Document Indexing

#### Single File
1. Go to **RAG Query** tab
2. Click "Single Document" section
3. Upload PDF, TXT, or MD file
4. Click **📤 Index**
5. Status shows chunk count when complete

#### Batch Upload
1. Go to **RAG Query** tab
2. Click "Batch Upload Documents"
3. Select multiple files (Ctrl+Click)
4. Click **📤 Upload All**
5. Progress updates as files are processed

#### From URL
1. Go to **RAG Query** tab
2. Enter URL in "Index from URL"
3. Click **🔗 Index**
4. Content extracted and indexed automatically

#### Raw Text
1. Go to **RAG Query** tab
2. Paste text in text area
3. Optionally set source name
4. Click **✍️ Index Text**

### Querying

1. Enter your question in query box
2. Select strategy:
   - **Two-Step**: Fast, good for simple questions
   - **Agentic**: Flexible, model decides retrieval
   - **Hybrid**: Slow, best accuracy
3. Set **Top-K** (default 5) - number of chunks to retrieve
4. Optional: Filter by source name
5. Click **🔍 Generate Answer**
6. View answer, sources, and metrics
7. Copy or export answer using buttons

### Knowledge Base Management

1. Go to **Knowledge Base** tab
2. View stats (total chunks, sources, storage used)
3. **Search documents**: Enter search term, click 🔍 Search
4. **View sources**: List shows all indexed sources
5. **Delete source**: Click "Delete" on source card
6. **Clear all**: Click 🗑️ Clear All Knowledge Base (careful!)

### Query History

1. Go to **History** tab
2. Browse all past queries with answers
3. **Toggle favorite**: Click ☆ Favorite to mark important
4. **Copy answer**: Click "Copy" to clipboard
5. **Delete**: Remove specific entry
6. **Export**: Download history as JSON, Markdown, or CSV
7. **Clear all**: Delete entire history

### Strategy Comparison

1. Go to **Compare** tab
2. Enter a query
3. Click **⚡ Compare All Strategies**
4. Results show:
   - Two-Step answer & metrics
   - Agentic answer & metrics
   - Hybrid answer & metrics
   - Best strategy recommendation
5. Compare grounding scores and retrieval counts

### Performance Dashboard

1. Go to **Performance** tab
2. View key metrics:
   - Total queries run
   - Average response time
   - Quality score percentage
   - Average grounding score
3. **Latency breakdown**: Embedding, retrieval, generation times
4. **Strategy comparison**: Performance by strategy type
5. **Clear metrics**: Reset performance data

### Settings

1. Go to **Settings** tab
2. View current configuration:
   - Chunk size and overlap
   - Max context chunks
   - Embedding model
   - LLM model
   - Vector store collection
3. Note: Changes require server restart

---

## API Reference

### Core Endpoints

#### Health Check
```
GET /health
```

**Response:**
```json
{"status": "healthy"}
```

---

### Indexing Endpoints

#### Index File
```
POST /api/index
Content-Type: multipart/form-data

Body:
- file: <PDF, TXT, or MD file>
```

**Response:**
```json
{
  "message": "File indexed successfully",
  "source": "document.pdf",
  "indexed_chunks": 45,
  "input_type": "file"
}
```

#### Index URL
```
POST /api/index/url
Content-Type: application/json

Body:
{
  "url": "https://example.com/article"
}
```

**Response:**
```json
{
  "message": "URL content indexed successfully",
  "source": "https://example.com/article",
  "indexed_chunks": 28,
  "input_type": "url"
}
```

#### Index Text
```
POST /api/index/text
Content-Type: application/json

Body:
{
  "text": "Your raw text content here...",
  "source": "custom_source_name"  // optional
}
```

**Response:**
```json
{
  "message": "Text indexed successfully",
  "source": "custom_source_name",
  "indexed_chunks": 12,
  "input_type": "text"
}
```

---

### Query Endpoints

#### Generate Answer (Core RAG)
```
POST /api/query
Content-Type: application/json

Body:
{
  "query": "Summarize the main points",
  "strategy": "hybrid",           // "two_step", "agentic", or "hybrid"
  "top_k": 5,                     // number of chunks to retrieve
  "metadata_filter": {            // optional
    "source": "document.pdf"
  }
}
```

**Response:**
```json
{
  "query": "Summarize the main points",
  "answer": "The main points are...",
  "strategy": "hybrid",
  "groundedness_score": 0.85,     // 0-1, higher = more grounded
  "retrieval_count": 5,
  "sources": [
    {
      "source": "document.pdf",
      "content": "Chunk of text...",
      "score": 0.92
    }
  ],
  "processing_time_ms": 3245
}
```

---

### Knowledge Base Endpoints

#### Get KB Statistics
```
GET /api/kb/stats
```

**Response:**
```json
{
  "vector_db_path": "./data/vector_store",
  "size_bytes": 5242880,
  "size_mb": 5.0,
  "total_chunks": 127,
  "sources": [
    {
      "name": "document.pdf",
      "chunk_count": 45,
      "input_type": "file"
    }
  ]
}
```

#### List Sources
```
GET /api/kb/sources
```

**Response:**
```json
{
  "sources": [
    {
      "name": "document.pdf",
      "chunk_count": 45,
      "input_type": "file"
    },
    {
      "name": "https://example.com",
      "chunk_count": 28,
      "input_type": "url"
    }
  ],
  "total_sources": 2
}
```

#### Search Documents
```
GET /api/kb/search?q=keyword
```

**Response:**
```json
{
  "query": "keyword",
  "results": [
    {
      "content": "Text chunk containing keyword...",
      "source": "document.pdf",
      "score": 0.89
    }
  ],
  "count": 1
}
```

#### Delete Source
```
DELETE /api/kb/source/{source_name}
```

**Response:**
```json
{
  "status": "deleted",
  "source": "document.pdf"
}
```

#### Clear Database
```
DELETE /api/kb/clear
```

**Response:**
```json
{
  "status": "success",
  "message": "All documents removed from knowledge base"
}
```

---

### History Endpoints

#### Get History
```
GET /api/history?limit=50
```

**Response:**
```json
{
  "count": 10,
  "history": [
    {
      "query": "What is X?",
      "answer": "X is...",
      "strategy": "two_step",
      "groundedness": 0.85,
      "retrieval_count": 5,
      "sources": ["doc1.pdf", "doc2.pdf"],
      "timestamp": "2024-03-13T10:30:45.123456",
      "is_favorite": false
    }
  ]
}
```

#### Toggle Favorite
```
POST /api/history/favorite/{timestamp}
```

**Response:**
```json
{
  "status": "toggled",
  "is_favorite": true
}
```

#### Delete Entry
```
DELETE /api/history/{timestamp}
```

**Response:**
```json
{
  "status": "deleted"
}
```

#### Clear History
```
DELETE /api/history
```

**Response:**
```json
{
  "status": "success",
  "message": "All history removed"
}
```

#### Export History
```
GET /api/history/export/{format}
```

Format options: `json`, `markdown`, `csv`

**Returns**: File download (streamed)

---

### Performance Endpoints

#### Get Performance Stats
```
GET /api/performance/stats
```

**Response:**
```json
{
  "total_queries": 42,
  "avg_embedding_time": 0.125,     // seconds
  "avg_retrieval_time": 0.089,
  "avg_generation_time": 3.456,
  "avg_total_time": 3.670,
  "avg_groundedness": 0.82,
  "high_quality_queries": 35,      // groundedness > 0.70
  "high_quality_percentage": 83,
  "by_strategy": {
    "two_step": {
      "count": 15,
      "avg_time": 2.1,
      "avg_groundedness": 0.80
    },
    "agentic": {
      "count": 12,
      "avg_time": 2.8,
      "avg_groundedness": 0.83
    },
    "hybrid": {
      "count": 15,
      "avg_time": 4.5,
      "avg_groundedness": 0.86
    }
  }
}
```

#### Get Latency Distribution
```
GET /api/performance/latency
```

**Response:**
```json
{
  "embedding": [0.10, 0.12, 0.11, ...],      // last 50 queries
  "retrieval": [0.08, 0.09, 0.07, ...],
  "generation": [3.2, 3.5, 3.1, ...]
}
```

#### Clear Metrics
```
DELETE /api/performance/clear
```

**Response:**
```json
{
  "status": "success",
  "message": "All performance metrics cleared"
}
```

---

### Comparison Endpoints

#### Compare Strategies
```
POST /api/compare/strategies
Content-Type: application/json

Body:
{
  "query": "Your question here"
}
```

**Response:**
```json
{
  "query": "Your question here",
  "strategies": {
    "two_step": {
      "answer": "Answer from two-step...",
      "groundedness_score": 0.82,
      "retrieval_count": 5
    },
    "agentic": {
      "answer": "Answer from agentic...",
      "groundedness_score": 0.84,
      "retrieval_count": 4
    },
    "hybrid": {
      "answer": "Answer from hybrid...",
      "groundedness_score": 0.88,
      "retrieval_count": 6
    }
  },
  "best_strategy": "hybrid"
}
```

---

### Export Endpoints

#### Export Answer
```
POST /api/export/answer
Content-Type: application/json

Body:
{
  "query": "Your question",
  "answer": "The answer text",
  "format": "markdown"  // or "html", "json"
}
```

**Response**: File stream (markdown, html, or json)

#### Get Settings
```
GET /api/settings/config
```

**Response:**
```json
{
  "chunk_size": 900,
  "chunk_overlap": 150,
  "max_context_chunks": 6,
  "embedding_model": "sentence-transformers/all-MiniLM-L6-v2",
  "groq_model": "llama-3.3-70b-versatile",
  "collection_name": "rag_knowledge"
}
```

---

## UI Tabs & Features

### Tab 1: RAG Query

**Purpose**: Primary query interface and document indexing

**Sections**:
1. **Index Knowledge Base**
   - Batch upload multiple files
   - Single file upload (PDF, TXT, MD)
   - URL indexing
   - Raw text input
   - Real-time status updates

2. **Query & Strategy Selection**
   - Query input box
   - Strategy dropdown (Two-Step, Agentic, Hybrid)
   - Top-K slider (1-20 chunks)
   - Source filter

3. **Results Display**
   - Answer with grounding validation
   - Hallucination risk indicator
   - Retrieval statistics
   - Source citations with similarity scores
   - Workflow visualization (5-step process)

4. **Action Buttons**
   - Copy answer to clipboard
   - Export as Markdown
   - Export as JSON

---

### Tab 2: Knowledge Base Manager

**Purpose**: Manage indexed documents and search

**Sections**:
1. **Statistics Grid**
   - Total chunks
   - Number of sources
   - Storage size (MB)

2. **Search Interface**
   - Semantic search input
   - Search results with similarity scores

3. **Indexed Sources List**
   - Source name and type
   - Chunk count per source
   - Delete button per source

4. **Management Options**
   - Clear entire knowledge base (with confirmation)

---

### Tab 3: Query History

**Purpose**: Browse and manage past queries

**Sections**:
1. **History Controls**
   - Export as JSON
   - Export as Markdown
   - Clear all history

2. **History List**
   - Query text
   - Answer preview
   - Metadata (strategy, grounding, retrieval count)
   - Copy button
   - Favorite toggle
   - Delete button
   - Timestamp for reference

---

### Tab 4: Compare Strategies

**Purpose**: Compare all three RAG strategies side-by-side

**Sections**:
1. **Comparison Input**
   - Query text area
   - Run comparison button

2. **Results Cards** (3 columns)
   - Two-Step RAG
     - Answer
     - Grounding percentage
     - Retrieved chunks count
   
   - Agentic RAG
     - Answer
     - Grounding percentage
     - Retrieved chunks count
   
   - Hybrid RAG
     - Answer
     - Grounding percentage
     - Retrieved chunks count

3. **Summary**
   - Best strategy recommendation

---

### Tab 5: Performance Dashboard

**Purpose**: Monitor system performance and quality metrics

**Sections**:
1. **Key Metrics Grid** (4 stats)
   - Total queries
   - Average response time
   - High quality percentage
   - Average grounding score

2. **Latency Breakdown**
   - Average embedding time
   - Average retrieval time
   - Average generation time

3. **Per-Strategy Performance**
   - Query count by strategy
   - Average response time by strategy
   - Average grounding by strategy

4. **Management**
   - Clear metrics button (with confirmation)

---

### Tab 6: Settings

**Purpose**: View system configuration

**Displayed Settings**:
- Chunk size (tokens)
- Chunk overlap (tokens)
- Max context chunks
- Embedding model name
- LLM model name
- Vector store collection name

**Note**: Configuration changes require server restart

---

## Advanced Configuration

### Chunking Strategy

Optimal chunk settings depend on document type:

**For Code/Technical Docs:**
```env
CHUNK_SIZE=1200
CHUNK_OVERLAP=200
MAX_CONTEXT_CHUNKS=4
```

**For Books/Articles:**
```env
CHUNK_SIZE=900
CHUNK_OVERLAP=150
MAX_CONTEXT_CHUNKS=6
```

**For Short Documents:**
```env
CHUNK_SIZE=500
CHUNK_OVERLAP=50
MAX_CONTEXT_CHUNKS=8
```

### Retrieval Tuning

Adjust top-k in UI or via API:
- **k=3**: Fast, precise answers
- **k=5**: Balanced (default)
- **k=10**: Comprehensive, slower

### Strategy Selection Guide

| Query Type | Strategy | Reason |
|-----------|----------|--------|
| Factual questions | Two-Step | Fast, good grounding |
| Knowledge check | Agentic | Agent decides retrieval |
| Complex synthesis | Hybrid | Validates answer quality |
| Real-time info | Two-Step + Filter | Specific sources |
| Comparison task | Hybrid | Needs verification |

---

## Performance Notes

### Typical Performance Metrics

| Component | Time | Notes |
|-----------|------|-------|
| Embedding | 100-200ms | One-time per query |
| Retrieval | 50-150ms | Semantic search |
| Generation | 1.5-5s | LLM response time |
| **Total** | **~3-5s** | Most queries complete in 3-5s |

### Optimization Tips

1. **Reduce Chunk Size** → Faster retrieval, but less context
2. **Reduce Top-K** → Fewer chunks to process
3. **Use Two-Step Strategy** → Faster than Hybrid
4. **Batch Queries** → Process multiple at once
5. **Index Strategically** → Only relevant documents

### Scalability

- **Small KB** (< 1M tokens): Full performance
- **Medium KB** (1-10M tokens): Minimal degradation
- **Large KB** (> 10M tokens): Consider source filtering

---

## Troubleshooting

### Server Won't Start

**Error**: `ModuleNotFoundError: No module named 'langchain_chroma'`

**Solution**:
```bash
pip install langchain_chroma
```

**Error**: `GROQ_API_KEY not found`

**Solution**:
1. Create `.env` file in project root
2. Add your Groq API key
3. Restart server

### Indexing Issues

**Issue**: "IndexError: list index out of range"

**Cause**: Empty file or corrupted PDF

**Solution**: Try different file format or re-export PDF

**Issue**: "File too large"

**Cause**: File exceeds memory limit

**Solution**: Split file into smaller chunks manually

### Retrieval Problems

**Issue**: "No relevant documents found"

**Cause**: Query doesn't match indexed content

**Solution**:
1. Check KB Manager tab to verify documents
2. Try searching for keywords manually
3. Rephrase query
4. Consider adding more documents

**Issue**: Low grounding score (< 60%)

**Cause**: Insufficient or irrelevant documents

**Solution**:
1. Index more relevant documents
2. Use Hybrid strategy for better validation
3. Verify document quality
4. Try different source filter

### Performance Issues

**Issue**: Slow response times (> 10s)

**Cause**: Large knowledge base or too many contexts

**Solution**:
```env
CHUNK_SIZE=600          # Reduce chunk size
MAX_CONTEXT_CHUNKS=4    # Fewer chunks
# Also reduce top_k in UI from 5 to 3
```

**Issue**: High memory usage

**Cause**: Large embeddings model or KB

**Solution**:
```env
# Can't change model easily, but can:
# 1. Clear unused documents
# 2. Reduce chunk size
# 3. Run on machine with more RAM
```

### UI Not Loading

**Issue**: Blank page or 404

**Check**:
1. Server is running: `curl http://127.0.0.1:8000/health`
2. Port 8000 is accessible
3. Network not blocking localhost
4. Browser cache (try refresh + Ctrl+Shift+R)

**Solution**:
```bash
# Kill any process on port 8000
# Then restart server
```

---

## Project Structure

```
RAG-Agent/
│
├── .env                          # Configuration (KEEP PRIVATE)
├── .env.example                  # Template for .env
├── requirements.txt              # Python dependencies
├── README.md                      # Quick start guide
├── README_FULL.md                # This file
│
├── app/
│   ├── main.py                   # FastAPI application (18 endpoints)
│   ├── rag/
│   │   ├── __init__.py
│   │   ├── service.py            # RAG strategies (two-step, agentic, hybrid)
│   │   ├── indexing.py           # Document indexing pipeline
│   │   ├── vector_store.py       # Chroma integration
│   │   ├── history.py            # Query history management (NEW)
│   │   ├── kb_manager.py         # Knowledge base management (NEW)
│   │   ├── performance.py        # Performance tracking (NEW)
│   │   └── export_utils.py       # Export utilities (NEW)
│   └── static/
│       ├── index.html            # Main UI (470 lines)
│       ├── styles.css            # Global styling
│       ├── tabs.css              # Tab/component styling (NEW)
│       ├── app.js                # Query & utility functions
│       └── tabs.js               # Tab logic & feature handlers (NEW)
│
├── data/
│   ├── vector_store/             # Chroma database (persistent)
│   ├── uploads/                  # Uploaded files
│   ├── exports/                  # Exported queries/answers
│   ├── query_history.jsonl       # Query history log
│   ├── performance_metrics.jsonl # Performance data
│   └── interaction_logs.jsonl    # All interactions
│
├── start.bat                     # Windows startup script
├── logs.bat                      # View logs (Windows)
├── test.bat                      # Run tests (Windows)
└── .git/                         # Git repository
```

### Key Files Description

| File | Purpose | Lines |
|------|---------|-------|
| `app/main.py` | FastAPI routes + 18 endpoints | ~500 |
| `app/rag/service.py` | RAG strategies | ~400 |
| `app/rag/indexing.py` | Document processing | ~200 |
| `app/rag/history.py` | Query persistence | 71 |
| `app/rag/kb_manager.py` | KB operations | 109 |
| `app/rag/performance.py` | Metrics tracking | 163 |
| `app/rag/export_utils.py` | Export functionality | 152 |
| `app/static/index.html` | UI structure | 470 |
| `app/static/tabs.js` | Tab handlers | 450+ |
| `app/static/app.js` | Query logic | 500+ |

---

## Development & Testing

### Run Tests

```bash
# Test endpoints
pytest tests/

# Test RAG strategy
python -m pytest tests/test_rag_strategies.py -v

# Test indexing
python -m pytest tests/test_indexing.py -v
```

### Debug Mode

```bash
# With verbose logging
LOGLEVEL=DEBUG uvicorn app.main:app --reload

# With request inspection
curl -v http://127.0.0.1:8000/api/kb/stats
```

### Profile Performance

```python
# In Python REPL
import timeit
from app.rag.service import RAGService

rag = RAGService()
elapsed = timeit.timeit(
    lambda: rag.query_two_step("test query"),
    number=5
) / 5
print(f"Average time: {elapsed:.2f}s")
```

---

## API Usage Examples

### Using cURL

```bash
# Index a file
curl -X POST -F "file=@document.pdf" http://127.0.0.1:8000/api/index

# Query with RAG
curl -X POST http://127.0.0.1:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is X?",
    "strategy": "hybrid",
    "top_k": 5
  }'

# Get KB stats
curl http://127.0.0.1:8000/api/kb/stats

# Get history
curl "http://127.0.0.1:8000/api/history?limit=10"

# Export history
curl http://127.0.0.1:8000/api/history/export/json > history.json
```

### Using Python

```python
import requests
import json

BASE_URL = "http://127.0.0.1:8000"

# Query
response = requests.post(
    f"{BASE_URL}/api/query",
    json={
        "query": "What is the main topic?",
        "strategy": "hybrid",
        "top_k": 5
    }
)
result = response.json()
print(result["answer"])

# Index file
files = {'file': open('document.pdf', 'rb')}
response = requests.post(f"{BASE_URL}/api/index", files=files)
print(response.json())

# Get performance stats
stats = requests.get(f"{BASE_URL}/api/performance/stats").json()
print(f"Total queries: {stats['total_queries']}")
```

---

## FAQ

### Q: Can I use different LLM models?

**A**: Yes! Change `GROQ_MODEL` in `.env`. Available models:
- `llama-3.3-70b-versatile` (recommended)
- `llama-3.3-70b-specdec`
- `mixtral-8x7b-32768`
- `llama-2-70b-chat`

### Q: How do I increase accuracy?

**A**: 
1. Use Hybrid strategy
2. Increase `MAX_CONTEXT_CHUNKS` to 8-10
3. Index more relevant documents
4. Reduce `CHUNK_SIZE` to 600-700 for specificity

### Q: Can I export the vector database?

**A**: You can backup `./data/vector_store/` directory. Chroma stores data persistently.

### Q: How many documents can I index?

**A**: Limited by disk space. Typically:
- 100-200 documents: No issues
- 500+ documents: Consider archiving old ones
- 10,000+: Split into multiple collections

### Q: How do I clear everything?

**A**: Use the UI:
1. Go to Knowledge Base tab
2. Click "Clear All Knowledge Base"
3. Go to History tab
4. Click "Clear History"

Or via API:
```bash
curl -X DELETE http://127.0.0.1:8000/api/kb/clear
curl -X DELETE http://127.0.0.1:8000/api/history
```

### Q: Is my data private?

**A**: Data stays on your machine/server. Groq API call sends query and retrieved chunks to generate response. Review Groq's privacy policy.

---

## Support & Contributing

### Issues

Found a bug? Please check:
1. `.env` configuration is correct
2. Groq API key is valid
3. All dependencies installed: `pip install -r requirements.txt`
4. Server logs for error messages

### Logs

View server logs:
```bash
# Windows
logs.bat

# Or check manually
tail -f nohup.out
```

---

## License

[Your License Here]

---

## Changelog

### Version 2.0 (Current)

**New Features:**
- 10 Enhancement tiers implemented
- Query History with persistence
- Knowledge Base Manager
- Performance Analytics Dashboard
- Strategy Comparison
- Export utilities (JSON/Markdown/HTML)
- Batch file upload
- Grounding validation
- Citation generation
- Advanced settings display

**Improvements:**
- Tabbed UI interface
- Real-time metrics
- Complete API documentation
- Enhanced error handling

### Version 1.0

**Initial Release:**
- Core RAG with 3 strategies
- Document indexing
- Basic query interface
- Simple source citation

---

**Last Updated**: March 13, 2026
**Status**: Production Ready ✅
