from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


RagStrategy = Literal["two_step", "agentic", "hybrid"]


class QueryRequest(BaseModel):
    query: str = Field(min_length=2)
    top_k: int = Field(default=5, ge=1, le=20)
    strategy: RagStrategy = "hybrid"
    metadata_filter: dict[str, str] | None = None


class SourceChunk(BaseModel):
    content: str
    source: str
    score: float | None = None
    metadata: dict = Field(default_factory=dict)


class QueryResponse(BaseModel):
    answer: str
    strategy: RagStrategy
    sources: list[SourceChunk]
    retrieval_count: int
    groundedness_score: float | None = None


class UrlIndexRequest(BaseModel):
    url: str = Field(min_length=8)


class TextIndexRequest(BaseModel):
    text: str = Field(min_length=10)
    source: str = "manual_input"


class IndexResponse(BaseModel):
    indexed_chunks: int
    collection: str
    message: str
