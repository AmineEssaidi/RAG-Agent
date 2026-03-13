from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel, Field


load_dotenv()


class Settings(BaseModel):
    groq_api_key: str = Field(default_factory=lambda: os.getenv("GROQ_API_KEY", ""))
    groq_model: str = Field(default_factory=lambda: os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"))
    embedding_model: str = Field(
        default_factory=lambda: os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
    )
    chroma_collection: str = Field(default_factory=lambda: os.getenv("CHROMA_COLLECTION", "rag_knowledge"))
    vector_db_dir: Path = Field(default_factory=lambda: Path(os.getenv("VECTOR_DB_DIR", "./data/vector_store")))
    chunk_size: int = Field(default_factory=lambda: int(os.getenv("CHUNK_SIZE", "900")))
    chunk_overlap: int = Field(default_factory=lambda: int(os.getenv("CHUNK_OVERLAP", "150")))
    max_context_chunks: int = Field(default_factory=lambda: int(os.getenv("MAX_CONTEXT_CHUNKS", "6")))


settings = Settings()
settings.vector_db_dir.mkdir(parents=True, exist_ok=True)
