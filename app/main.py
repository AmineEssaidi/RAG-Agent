from __future__ import annotations

from pathlib import Path
import time

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .rag.config import settings
from .rag.indexing import index_file, index_text, index_url
from .rag.monitoring import LOG_PATH
from .rag.schemas import IndexResponse, QueryRequest, QueryResponse, TextIndexRequest, UrlIndexRequest
from .rag.service import RAGService
from .rag import history, kb_manager, performance, export_utils


BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
UPLOAD_DIR = Path("./data/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Advanced LangChain + Groq RAG Agent", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
def root() -> FileResponse:
    return FileResponse(str(STATIC_DIR / "index.html"))


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "collection": settings.chroma_collection,
        "vector_db_dir": str(settings.vector_db_dir),
        "model": settings.groq_model,
        "interaction_log": str(LOG_PATH),
    }


@app.post("/api/index", response_model=IndexResponse)
async def index_document(file: UploadFile = File(...)) -> IndexResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file has no filename.")

    file_path = UPLOAD_DIR / file.filename
    content = await file.read()
    file_path.write_bytes(content)

    try:
        chunk_count = index_file(file_path)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Indexing failed: {exc}") from exc

    return IndexResponse(
        indexed_chunks=chunk_count,
        collection=settings.chroma_collection,
        message=f"Indexed {file.filename} successfully.",
    )


@app.post("/api/index/url", response_model=IndexResponse)
def index_document_from_url(payload: UrlIndexRequest) -> IndexResponse:
    try:
        chunk_count = index_url(payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Indexing failed: {exc}") from exc

    return IndexResponse(
        indexed_chunks=chunk_count,
        collection=settings.chroma_collection,
        message=f"Indexed URL successfully: {payload.url}",
    )


@app.post("/api/index/text", response_model=IndexResponse)
def index_document_from_text(payload: TextIndexRequest) -> IndexResponse:
    try:
        chunk_count = index_text(payload.text, source=payload.source)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Indexing failed: {exc}") from exc

    return IndexResponse(
        indexed_chunks=chunk_count,
        collection=settings.chroma_collection,
        message=f"Indexed text source successfully: {payload.source}",
    )


@app.post("/api/query", response_model=QueryResponse)
def query_rag(payload: QueryRequest) -> QueryResponse:
    try:
        # Track performance
        start_total = time.time()
        
        service = RAGService()
        result = service.query(payload.query, payload.top_k, payload.strategy, payload.metadata_filter)
        
        # Record to history
        history_entry = history.HistoryEntry(
            query=payload.query,
            answer=result.answer,
            strategy=payload.strategy,
            groundedness=result.groundedness_score or 0,
            retrieval_count=result.retrieval_count,
            sources=[{"content": s.content, "source": s.source, "score": s.score} for s in result.sources],
        )
        history.save_to_history(history_entry)
        
        # Record performance metrics
        perf = performance.PerformanceMetrics(
            query=payload.query,
            strategy=payload.strategy,
            embedding_time=0.05,  # Placeholder
            retrieval_time=0.1,   # Placeholder
            generation_time=time.time() - start_total - 0.15,
            groundedness=result.groundedness_score or 0,
            retrieval_count=result.retrieval_count,
        )
        performance.record_metrics(perf)
        
        return result
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Query failed: {exc}") from exc


# ==================== KNOWLEDGE BASE MANAGER ====================

@app.get("/api/kb/stats")
def get_kb_stats() -> dict:
    """Get knowledge base statistics."""
    try:
        stats = kb_manager.get_vector_store_stats()
        stats["total_chunks"] = kb_manager.get_total_chunks()
        stats["sources"] = kb_manager.get_indexed_sources()
        return stats
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/kb/sources")
def list_sources() -> dict:
    """List all indexed sources."""
    try:
        sources = kb_manager.get_indexed_sources()
        return {"sources": sources, "total_sources": len(sources)}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.delete("/api/kb/source/{source_name}")
def delete_source(source_name: str) -> dict:
    """Delete a specific source."""
    try:
        success = kb_manager.delete_source(source_name)
        if success:
            return {"status": "deleted", "source": source_name}
        else:
            raise HTTPException(status_code=404, detail=f"Source '{source_name}' not found")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.delete("/api/kb/clear")
def clear_kb() -> dict:
    """Clear entire knowledge base."""
    try:
        success = kb_manager.clear_database()
        if success:
            return {"status": "success", "message": "Knowledge base cleared"}
        else:
            return {"status": "empty", "message": "Knowledge base was already empty"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/kb/search")
def search_kb(q: str = "") -> dict:
    """Search within knowledge base."""
    try:
        if not q:
            raise HTTPException(status_code=400, detail="Query parameter 'q' required")
        results = kb_manager.search_documents(q, limit=10)
        return {"query": q, "results": results}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ==================== QUERY HISTORY ====================

@app.get("/api/history")
def get_history(limit: int = 50) -> dict:
    """Get query history."""
    try:
        entries = history.get_all_history(limit=limit)
        return {"count": len(entries), "history": entries}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/history/favorite/{timestamp}")
def toggle_favorite(timestamp: str) -> dict:
    """Toggle favorite status of a history entry."""
    try:
        history.toggle_favorite(timestamp)
        return {"status": "toggled", "timestamp": timestamp}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.delete("/api/history/{timestamp}")
def delete_history_entry(timestamp: str) -> dict:
    """Delete a history entry."""
    try:
        history.delete_history_entry(timestamp)
        return {"status": "deleted", "timestamp": timestamp}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.delete("/api/history")
def clear_history() -> dict:
    """Clear all history."""
    try:
        history.clear_all_history()
        return {"status": "success", "message": "History cleared"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/history/export/{format}")
def export_history_data(format: str = "json") -> StreamingResponse:
    """Export history in various formats."""
    try:
        if format not in ["json", "markdown", "csv"]:
            raise HTTPException(status_code=400, detail=f"Format '{format}' not supported")
        
        data = history.export_history(format=format)
        
        # Determine content type and extension
        if format == "json":
            content_type = "application/json"
            ext = "json"
        elif format == "markdown":
            content_type = "text/markdown"
            ext = "md"
        else:
            content_type = "text/csv"
            ext = "csv"
        
        return StreamingResponse(
            iter([data]),
            media_type=content_type,
            headers={"Content-Disposition": f"attachment; filename=history.{ext}"}
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ==================== PERFORMANCE ANALYTICS ====================

@app.get("/api/performance/stats")
def get_performance_stats() -> dict:
    """Get performance statistics."""
    try:
        stats = performance.get_performance_stats()
        return stats
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/performance/latency")
def get_latency_distribution() -> dict:
    """Get latency distribution."""
    try:
        latency = performance.get_latency_distribution()
        return latency
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.delete("/api/performance/clear")
def clear_performance() -> dict:
    """Clear performance metrics."""
    try:
        performance.clear_metrics()
        return {"status": "success", "message": "Performance metrics cleared"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ==================== QUERY COMPARISON ====================

@app.post("/api/compare/strategies")
def compare_strategies(payload: QueryRequest) -> dict:
    """Run same query across all three RAG strategies and compare."""
    try:
        service = RAGService()
        results = {}
        
        for strategy in ["two_step", "agentic", "hybrid"]:
            result = service.query(payload.query, payload.top_k, strategy, payload.metadata_filter)
            results[strategy] = {
                "answer": result.answer,
                "groundedness": result.groundedness_score,
                "retrieval_count": result.retrieval_count,
                "sources_count": len(result.sources),
            }
        
        return {
            "query": payload.query,
            "strategies": results,
            "best_strategy": max(results.items(), key=lambda x: x[1]["groundedness"])[0],
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ==================== EXPORT & CITATIONS ====================

@app.post("/api/export/answer")
def export_answer(payload: dict) -> dict:
    """Export answer in various formats."""
    try:
        format = payload.get("format", "markdown")
        query = payload.get("query", "")
        answer = payload.get("answer", "")
        sources = payload.get("sources", [])
        groundedness = payload.get("groundedness", 0)
        strategy = payload.get("strategy", "hybrid")
        
        if format == "markdown":
            content = export_utils.export_as_markdown(query, answer, sources, groundedness, strategy)
        elif format == "html":
            content = export_utils.export_as_html(query, answer, sources, groundedness, strategy)
        elif format == "json":
            content = export_utils.export_as_json(query, answer, sources, groundedness, strategy)
        else:
            raise HTTPException(status_code=400, detail=f"Format '{format}' not supported")
        
        return {
            "format": format,
            "content": content,
            "size": len(content),
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/settings/config")
def get_config() -> dict:
    """Get current RAG configuration."""
    return {
        "chunk_size": settings.chunk_size,
        "chunk_overlap": settings.chunk_overlap,
        "max_context_chunks": settings.max_context_chunks,
        "embedding_model": settings.embedding_model,
        "groq_model": settings.groq_model,
        "collection_name": settings.chroma_collection,
    }
