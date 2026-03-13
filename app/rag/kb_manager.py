"""Knowledge base manager for inspecting and managing indexed documents."""

import os
from pathlib import Path
from typing import List, Dict


def get_vector_store_stats() -> Dict:
    """Get statistics about the vector database."""
    vector_db_path = Path("./data/vector_store")
    
    total_size = 0
    if vector_db_path.exists():
        for file in vector_db_path.rglob("*"):
            if file.is_file():
                total_size += file.stat().st_size
    
    size_mb = total_size / (1024 * 1024)
    
    return {
        "vector_db_path": str(vector_db_path),
        "exists": vector_db_path.exists(),
        "size_bytes": total_size,
        "size_mb": round(size_mb, 2),
    }


def get_indexed_sources() -> List[Dict]:
    """Get list of all indexed sources from the vector database."""
    from .vector_store import get_vector_store
    
    try:
        vector_store = get_vector_store()
        
        # Get all documents from the collection
        all_docs = vector_store.get()
        
        # Extract unique sources and count chunks
        sources = {}
        for metadata in all_docs.get("metadatas", []):
            source = metadata.get("source", "unknown")
            if source not in sources:
                sources[source] = {
                    "name": source,
                    "chunk_count": 0,
                    "input_type": metadata.get("input_type", "unknown"),
                }
            sources[source]["chunk_count"] += 1
        
        return sorted(list(sources.values()), key=lambda x: x["chunk_count"], reverse=True)
    
    except Exception as e:
        return [{"error": str(e)}]


def get_total_chunks() -> int:
    """Get total number of indexed chunks."""
    from .vector_store import get_vector_store
    
    try:
        vector_store = get_vector_store()
        all_docs = vector_store.get()
        return len(all_docs.get("ids", []))
    except Exception:
        return 0


def delete_source(source_name: str) -> bool:
    """Delete all chunks associated with a source."""
    from .vector_store import get_vector_store
    
    try:
        vector_store = get_vector_store()
        all_docs = vector_store.get()
        
        # Find IDs to delete
        ids_to_delete = []
        for i, metadata in enumerate(all_docs.get("metadatas", [])):
            if metadata.get("source") == source_name:
                ids_to_delete.append(all_docs["ids"][i])
        
        # Delete if found
        if ids_to_delete:
            vector_store.delete(ids=ids_to_delete)
            return True
        return False
    
    except Exception as e:
        print(f"Error deleting source: {e}")
        return False


def clear_database() -> bool:
    """Clear entire knowledge base."""
    from .vector_store import get_vector_store
    
    try:
        vector_store = get_vector_store()
        all_docs = vector_store.get()
        
        if all_docs.get("ids"):
            vector_store.delete(ids=all_docs["ids"])
            return True
        return False
    
    except Exception as e:
        print(f"Error clearing database: {e}")
        return False


def search_documents(query_text: str, limit: int = 10) -> List[Dict]:
    """Search within indexed documents."""
    from .vector_store import get_vector_store
    
    try:
        vector_store = get_vector_store()
        results = vector_store.similarity_search_with_relevance_scores(query_text, k=limit)
        
        docs_list = []
        for doc, score in results:
            docs_list.append({
                "content": doc.page_content[:300],
                "source": doc.metadata.get("source", "unknown"),
                "score": score,
            })
        
        return docs_list
    
    except Exception as e:
        return [{"error": str(e)}]
