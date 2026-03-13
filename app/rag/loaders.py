from __future__ import annotations

from pathlib import Path
from urllib.parse import urlparse

from langchain_community.document_loaders import PyPDFLoader, TextLoader, WebBaseLoader
from langchain_core.documents import Document


SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".md"}


def _enrich_metadata(doc: Document, source: str, filename: str | None = None) -> None:
    doc.metadata["source"] = source
    if filename:
        doc.metadata["filename"] = filename


def load_document(file_path: Path) -> list[Document]:
    extension = file_path.suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {extension}. Allowed: {sorted(SUPPORTED_EXTENSIONS)}")

    if extension == ".pdf":
        loader = PyPDFLoader(str(file_path))
    else:
        loader = TextLoader(str(file_path), encoding="utf-8")

    docs = loader.load()
    for doc in docs:
        _enrich_metadata(doc, source=str(doc.metadata.get("source", file_path.name)), filename=file_path.name)
    return docs


def load_url(url: str) -> list[Document]:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        raise ValueError("Only http/https URLs are supported.")

    loader = WebBaseLoader(web_paths=[url])
    docs = loader.load()
    for doc in docs:
        _enrich_metadata(doc, source=url)
        doc.metadata["url"] = url
    return docs


def load_text(text: str, source: str = "manual_input") -> list[Document]:
    content = text.strip()
    if not content:
        raise ValueError("Text content is empty.")
    return [Document(page_content=content, metadata={"source": source, "input_type": "text"})]
