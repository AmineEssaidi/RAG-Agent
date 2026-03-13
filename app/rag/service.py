from __future__ import annotations

from dataclasses import dataclass
import re

from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, SystemMessage

from .config import settings
from .generation import get_llm
from .monitoring import estimate_groundedness, log_interaction
from .schemas import QueryResponse, RagStrategy, SourceChunk
from .vector_store import get_vector_store


@dataclass
class Retrieved:
    doc: Document
    score: float | None


class RAGService:
    def __init__(self) -> None:
        self.vector_store = get_vector_store()
        self.llm = get_llm()

    def _normalize_query(self, query: str) -> str:
        normalized = re.sub(r"\s+", " ", query).strip()
        if len(normalized) < 2:
            raise ValueError("Query must contain at least 2 non-space characters.")
        return normalized

    def _retrieve(self, query: str, top_k: int, metadata_filter: dict[str, str] | None = None) -> list[Retrieved]:
        search_kwargs = {"k": top_k}
        if metadata_filter:
            search_kwargs["filter"] = metadata_filter
        scored = self.vector_store.similarity_search_with_relevance_scores(query, **search_kwargs)
        return [Retrieved(doc=d, score=s) for d, s in scored]

    def _build_context(self, retrieved: list[Retrieved]) -> str:
        if not retrieved:
            return "No relevant context found in the knowledge base."

        lines: list[str] = []
        for idx, item in enumerate(retrieved[: settings.max_context_chunks], start=1):
            source = item.doc.metadata.get("source", "unknown")
            score = f"{item.score:.4f}" if item.score is not None else "n/a"
            lines.append(f"[{idx}] source={source} score={score}\\n{item.doc.page_content}")
        return "\\n\\n".join(lines)

    def _sources(self, retrieved: list[Retrieved]) -> list[SourceChunk]:
        items: list[SourceChunk] = []
        for item in retrieved:
            items.append(
                SourceChunk(
                    content=item.doc.page_content,
                    source=str(item.doc.metadata.get("source", "unknown")),
                    score=item.score,
                    metadata=item.doc.metadata,
                )
            )
        return items

    def _answer_two_step(self, query: str, retrieved: list[Retrieved]) -> str:
        context = self._build_context(retrieved)
        prompt = [
            SystemMessage(
                content=(
                    "You are an advanced RAG assistant. Answer only from the provided context. "
                    "If context is insufficient, say what is missing. Cite sources as [1], [2], etc."
                )
            ),
            HumanMessage(content=f"User question:\\n{query}\\n\\nContext:\\n{context}"),
        ]
        return self.llm.invoke(prompt).content

    def _answer_agentic(
        self,
        query: str,
        top_k: int,
        metadata_filter: dict[str, str] | None,
    ) -> tuple[str, list[Retrieved]]:
        plan_prompt = [
            SystemMessage(
                content=(
                    "Decide if retrieval is needed for the user question. Reply with one word: NEED_RETRIEVAL or DIRECT_ANSWER."
                )
            ),
            HumanMessage(content=query),
        ]
        decision = str(self.llm.invoke(plan_prompt).content).upper()
        if "DIRECT_ANSWER" in decision:
            direct = self.llm.invoke(
                [
                    SystemMessage(content="Answer concisely and include assumptions if no external context is used."),
                    HumanMessage(content=query),
                ]
            ).content
            return direct, []

        retrieved = self._retrieve(query, top_k, metadata_filter=metadata_filter)
        answer = self._answer_two_step(query, retrieved)
        return answer, retrieved

    def _answer_hybrid(self, query: str, retrieved: list[Retrieved]) -> str:
        draft = self._answer_two_step(query, retrieved)
        validation_context = self._build_context(retrieved)
        validation_prompt = [
            SystemMessage(
                content=(
                    "Validate the draft against context. Improve factual grounding, reduce hallucinations, and keep citations."
                )
            ),
            HumanMessage(
                content=(
                    f"Question:\\n{query}\\n\\nDraft answer:\\n{draft}\\n\\n"
                    f"Context for validation:\\n{validation_context}"
                )
            ),
        ]
        return self.llm.invoke(validation_prompt).content

    def query(
        self,
        query: str,
        top_k: int,
        strategy: RagStrategy,
        metadata_filter: dict[str, str] | None = None,
    ) -> QueryResponse:
        normalized_query = self._normalize_query(query)
        if strategy == "agentic":
            answer, retrieved = self._answer_agentic(normalized_query, top_k, metadata_filter)
        else:
            retrieved = self._retrieve(normalized_query, top_k, metadata_filter=metadata_filter)
            answer = (
                self._answer_two_step(normalized_query, retrieved)
                if strategy == "two_step"
                else self._answer_hybrid(normalized_query, retrieved)
            )

        sources = self._sources(retrieved)
        groundedness_score = estimate_groundedness(str(answer), [source.content for source in sources])
        log_interaction(
            query=normalized_query,
            strategy=strategy,
            top_k=top_k,
            retrieval_count=len(sources),
            groundedness_score=groundedness_score,
        )
        return QueryResponse(
            answer=str(answer),
            strategy=strategy,
            sources=sources,
            retrieval_count=len(sources),
            groundedness_score=groundedness_score,
        )
