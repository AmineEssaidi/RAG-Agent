"""Performance tracking and analytics for RAG system."""

import json
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional


PERF_PATH = Path("./data/performance_metrics.jsonl")


class PerformanceMetrics:
    """Track performance metrics for queries."""
    
    def __init__(
        self,
        query: str,
        strategy: str,
        embedding_time: float,
        retrieval_time: float,
        generation_time: float,
        groundedness: float,
        retrieval_count: int,
        timestamp: Optional[str] = None,
    ):
        self.query = query
        self.strategy = strategy
        self.embedding_time = embedding_time
        self.retrieval_time = retrieval_time
        self.generation_time = generation_time
        self.total_time = embedding_time + retrieval_time + generation_time
        self.groundedness = groundedness
        self.retrieval_count = retrieval_count
        self.timestamp = timestamp or datetime.now().isoformat()
    
    def to_dict(self):
        return {
            "timestamp": self.timestamp,
            "query": self.query,
            "strategy": self.strategy,
            "embedding_time": round(self.embedding_time, 3),
            "retrieval_time": round(self.retrieval_time, 3),
            "generation_time": round(self.generation_time, 3),
            "total_time": round(self.total_time, 3),
            "groundedness": round(self.groundedness, 4),
            "retrieval_count": self.retrieval_count,
        }


def record_metrics(metrics: PerformanceMetrics) -> None:
    """Record performance metrics."""
    PERF_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(PERF_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(metrics.to_dict()) + "\n")


def get_performance_stats(limit: int = 100) -> Dict:
    """Get aggregated performance statistics."""
    if not PERF_PATH.exists():
        return {
            "total_queries": 0,
            "avg_embedding_time": 0,
            "avg_retrieval_time": 0,
            "avg_generation_time": 0,
            "avg_total_time": 0,
            "avg_groundedness": 0,
            "high_quality_queries": 0,
            "by_strategy": {},
        }
    
    metrics = []
    with open(PERF_PATH, "r", encoding="utf-8") as f:
        for line in f:
            try:
                metrics.append(json.loads(line.strip()))
            except json.JSONDecodeError:
                continue
    
    if not metrics:
        return {
            "total_queries": 0,
            "avg_embedding_time": 0,
            "avg_retrieval_time": 0,
            "avg_generation_time": 0,
            "avg_total_time": 0,
            "avg_groundedness": 0,
            "high_quality_queries": 0,
            "by_strategy": {},
        }
    
    # Take last N records
    recent = metrics[-limit:]
    
    # Calculate averages
    avg_embedding = sum(m["embedding_time"] for m in recent) / len(recent)
    avg_retrieval = sum(m["retrieval_time"] for m in recent) / len(recent)
    avg_generation = sum(m["generation_time"] for m in recent) / len(recent)
    avg_total = sum(m["total_time"] for m in recent) / len(recent)
    avg_groundedness = sum(m["groundedness"] for m in recent) / len(recent)
    high_quality = sum(1 for m in recent if m["groundedness"] > 0.6)
    
    # By strategy
    by_strategy = {}
    for strategy in ["two_step", "agentic", "hybrid"]:
        strategy_metrics = [m for m in recent if m["strategy"] == strategy]
        if strategy_metrics:
            by_strategy[strategy] = {
                "count": len(strategy_metrics),
                "avg_time": round(sum(m["total_time"] for m in strategy_metrics) / len(strategy_metrics), 3),
                "avg_groundedness": round(sum(m["groundedness"] for m in strategy_metrics) / len(strategy_metrics), 4),
            }
    
    return {
        "total_queries": len(recent),
        "avg_embedding_time": round(avg_embedding, 3),
        "avg_retrieval_time": round(avg_retrieval, 3),
        "avg_generation_time": round(avg_generation, 3),
        "avg_total_time": round(avg_total, 3),
        "avg_groundedness": round(avg_groundedness, 4),
        "high_quality_queries": high_quality,
        "high_quality_percentage": round(100 * high_quality / len(recent), 1),
        "by_strategy": by_strategy,
    }


def get_latency_distribution() -> Dict:
    """Get latency distribution for visualization."""
    if not PERF_PATH.exists():
        return {"embedding": [], "retrieval": [], "generation": []}
    
    metrics = []
    with open(PERF_PATH, "r", encoding="utf-8") as f:
        for line in f:
            try:
                metrics.append(json.loads(line.strip()))
            except json.JSONDecodeError:
                continue
    
    # Get last 50 for visualization
    recent = metrics[-50:]
    
    return {
        "embedding": [m["embedding_time"] for m in recent],
        "retrieval": [m["retrieval_time"] for m in recent],
        "generation": [m["generation_time"] for m in recent],
    }


def clear_metrics() -> None:
    """Clear all performance metrics."""
    if PERF_PATH.exists():
        PERF_PATH.unlink()
