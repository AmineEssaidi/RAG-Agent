from __future__ import annotations

import json
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path


LOG_PATH = Path("./data/interaction_logs.jsonl")
LOG_PATH.parent.mkdir(parents=True, exist_ok=True)


@dataclass
class InteractionLog:
    timestamp: str
    query: str
    strategy: str
    top_k: int
    retrieval_count: int
    groundedness_score: float | None


def estimate_groundedness(answer: str, sources: list[str]) -> float | None:
    if not answer.strip() or not sources:
        return None

    answer_tokens = {token.lower() for token in answer.split() if len(token) > 3}
    if not answer_tokens:
        return None

    context_tokens: set[str] = set()
    for source in sources:
        context_tokens.update({token.lower() for token in source.split() if len(token) > 3})

    if not context_tokens:
        return None

    overlap = len(answer_tokens.intersection(context_tokens))
    score = overlap / max(len(answer_tokens), 1)
    return round(score, 4)


def log_interaction(
    *,
    query: str,
    strategy: str,
    top_k: int,
    retrieval_count: int,
    groundedness_score: float | None,
) -> None:
    event = InteractionLog(
        timestamp=datetime.now(timezone.utc).isoformat(),
        query=query,
        strategy=strategy,
        top_k=top_k,
        retrieval_count=retrieval_count,
        groundedness_score=groundedness_score,
    )
    with LOG_PATH.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(asdict(event), ensure_ascii=False) + "\n")
