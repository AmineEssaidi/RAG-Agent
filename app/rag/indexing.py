from __future__ import annotations

from pathlib import Path

from langchain_text_splitters import RecursiveCharacterTextSplitter

from .config import settings
from .loaders import load_document, load_text, load_url
from .vector_store import get_vector_store


def _index_documents(raw_docs: list) -> int:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )
    chunks = splitter.split_documents(raw_docs)

    vector_store = get_vector_store()
    vector_store.add_documents(chunks)
    return len(chunks)


def index_file(file_path: Path) -> int:
    raw_docs = load_document(file_path)
    return _index_documents(raw_docs)


def index_url(url: str) -> int:
    raw_docs = load_url(url)
    return _index_documents(raw_docs)


def index_text(text: str, source: str = "manual_input") -> int:
    raw_docs = load_text(text, source=source)
    return _index_documents(raw_docs)
