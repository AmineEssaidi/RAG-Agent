"""Query history management for saving and retrieving past queries."""

import json
from datetime import datetime
from pathlib import Path
from typing import Optional

HISTORY_PATH = Path("./data/query_history.jsonl")


class HistoryEntry:
    """Represents a single query history entry."""
    
    def __init__(
        self,
        query: str,
        answer: str,
        strategy: str,
        groundedness: float,
        retrieval_count: int,
        sources: list,
        timestamp: Optional[str] = None,
        is_favorite: bool = False,
    ):
        self.query = query
        self.answer = answer
        self.strategy = strategy
        self.groundedness = groundedness
        self.retrieval_count = retrieval_count
        self.sources = sources
        self.timestamp = timestamp or datetime.now().isoformat()
        self.is_favorite = is_favorite
    
    def to_dict(self):
        return {
            "query": self.query,
            "answer": self.answer,
            "strategy": self.strategy,
            "groundedness": self.groundedness,
            "retrieval_count": self.retrieval_count,
            "sources": self.sources,
            "timestamp": self.timestamp,
            "is_favorite": self.is_favorite,
        }
    
    @staticmethod
    def from_dict(data):
        return HistoryEntry(**data)


def save_to_history(entry: HistoryEntry) -> None:
    """Append a query history entry."""
    HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(HISTORY_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry.to_dict()) + "\n")


def get_all_history(limit: int = 100) -> list:
    """Get all history entries (ordered by oldest first, reversed for UI)."""
    if not HISTORY_PATH.exists():
        return []
    
    entries = []
    with open(HISTORY_PATH, "r", encoding="utf-8") as f:
        for line in f:
            try:
                entries.append(json.loads(line.strip()))
            except json.JSONDecodeError:
                continue
    
    return sorted(entries, key=lambda x: x["timestamp"], reverse=True)[:limit]


def toggle_favorite(timestamp: str) -> None:
    """Toggle favorite status of a history entry."""
    if not HISTORY_PATH.exists():
        return
    
    entries = []
    with open(HISTORY_PATH, "r", encoding="utf-8") as f:
        for line in f:
            try:
                entry = json.loads(line.strip())
                if entry["timestamp"] == timestamp:
                    entry["is_favorite"] = not entry["is_favorite"]
                entries.append(entry)
            except json.JSONDecodeError:
                continue
    
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        for entry in entries:
            f.write(json.dumps(entry) + "\n")


def delete_history_entry(timestamp: str) -> None:
    """Delete a specific history entry."""
    if not HISTORY_PATH.exists():
        return
    
    entries = []
    with open(HISTORY_PATH, "r", encoding="utf-8") as f:
        for line in f:
            try:
                entry = json.loads(line.strip())
                if entry["timestamp"] != timestamp:
                    entries.append(entry)
            except json.JSONDecodeError:
                continue
    
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        for entry in entries:
            f.write(json.dumps(entry) + "\n")


def clear_all_history() -> None:
    """Clear all history."""
    if HISTORY_PATH.exists():
        HISTORY_PATH.unlink()


def export_history(format: str = "json") -> str:
    """Export history in various formats."""
    entries = get_all_history(limit=10000)
    
    if format == "json":
        return json.dumps(entries, indent=2)
    
    elif format == "markdown":
        md = "# Query History\n\n"
        for i, entry in enumerate(entries, 1):
            md += f"## Query {i}\n"
            md += f"**Date:** {entry['timestamp']}\n"
            md += f"**Strategy:** {entry['strategy']}\n"
            md += f"**Grounding:** {entry['groundedness']:.2%}\n\n"
            md += f"**Q:** {entry['query']}\n\n"
            md += f"**A:** {entry['answer']}\n\n"
            md += "---\n\n"
        return md
    
    elif format == "csv":
        import csv
        from io import StringIO
        
        output = StringIO()
        writer = csv.DictWriter(output, fieldnames=["timestamp", "query", "strategy", "groundedness", "retrieval_count"])
        writer.writeheader()
        for entry in entries:
            writer.writerow({
                "timestamp": entry["timestamp"],
                "query": entry["query"][:100],
                "strategy": entry["strategy"],
                "groundedness": f"{entry['groundedness']:.2%}",
                "retrieval_count": entry["retrieval_count"],
            })
        return output.getvalue()
    
    else:
        return json.dumps(entries, indent=2)
