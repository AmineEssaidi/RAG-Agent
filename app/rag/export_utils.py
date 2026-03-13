"""Export utilities for answers and sources in various formats."""

import json
from typing import List, Dict, Optional
from pathlib import Path
import base64


def export_as_markdown(
    query: str,
    answer: str,
    sources: List[Dict],
    groundedness: float,
    strategy: str,
) -> str:
    """Export answer and sources as Markdown."""
    
    md = f"""# Query Response

## Question
{query}

## Answer
{answer}

## Metadata
- **Strategy:** {strategy}
- **Grounding Score:** {groundedness:.2%}
- **Sources Retrieved:** {len(sources)}

## Retrieved Sources
"""
    
    for i, source in enumerate(sources, 1):
        score = source.get("score", 0)
        content = source.get("content", "")[:500]
        source_name = source.get("source", "unknown")
        
        md += f"\n### [{i}] {source_name}\n"
        md += f"**Similarity Score:** {score:.4f}\n\n"
        md += f"{content}...\n"
    
    return md


def export_as_html(
    query: str,
    answer: str,
    sources: List[Dict],
    groundedness: float,
    strategy: str,
) -> str:
    """Export answer and sources as HTML."""
    
    sources_html = ""
    for i, source in enumerate(sources, 1):
        score = source.get("score", 0)
        content = source.get("content", "")[:500]
        source_name = source.get("source", "unknown")
        
        sources_html += f"""
        <div class="source-item">
            <h3>[{i}] {source_name}</h3>
            <p><strong>Similarity:</strong> {score:.4f}</p>
            <p>{content}...</p>
        </div>
        """
    
    html = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>RAG Answer Export</title>
        <style>
            body {{ font-family: 'Segoe UI', sans-serif; line-height: 1.6; color: #333; max-width: 900px; margin: 0 auto; padding: 20px; }}
            .container {{ background: #f5f5f5; padding: 20px; border-radius: 8px; }}
            .metadata {{ background: rgba(255, 23, 68, 0.1); padding: 15px; border-left: 4px solid #ff1744; border-radius: 4px; margin: 20px 0; }}
            .answer {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }}
            .sources {{ margin: 20px 0; }}
            .source-item {{ background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border: 1px solid #ddd; }}
            h1 {{ color: #ff1744; }}
            h2 {{ color: #333; margin-top: 25px; }}
            code {{ background: #f0f0f0; padding: 2px 6px; border-radius: 3px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <h1>RAG Answer Export</h1>
            
            <h2>Question</h2>
            <p>{query}</p>
            
            <div class="metadata">
                <p><strong>Strategy:</strong> {strategy}</p>
                <p><strong>Grounding Score:</strong> {groundedness:.2%}</p>
                <p><strong>Sources Retrieved:</strong> {len(sources)}</p>
            </div>
            
            <h2>Answer</h2>
            <div class="answer">
                <p>{answer}</p>
            </div>
            
            <h2>Retrieved Sources</h2>
            <div class="sources">
                {sources_html}
            </div>
        </div>
    </body>
    </html>
    """
    
    return html


def export_as_json(
    query: str,
    answer: str,
    sources: List[Dict],
    groundedness: float,
    strategy: str,
) -> str:
    """Export answer and sources as JSON."""
    
    data = {
        "query": query,
        "answer": answer,
        "metadata": {
            "strategy": strategy,
            "groundedness": groundedness,
            "sources_count": len(sources),
        },
        "sources": sources,
    }
    
    return json.dumps(data, indent=2)


def generate_citation(
    source_name: str,
    source_content: str,
    format: str = "APA",
) -> str:
    """Generate citation in various formats."""
    
    if format == "APA":
        return f"{source_name}. (2026). Retrieved from knowledge base."
    
    elif format == "MLA":
        return f'"{source_name}." Knowledge Base, 2026.'
    
    elif format == "Chicago":
        return f"{source_name}. Accessed 2026. Knowledge Base."
    
    else:
        return source_name


def save_export(filename: str, content: str, format: str = "markdown") -> str:
    """Save export to file and return path."""
    
    export_dir = Path("./data/exports")
    export_dir.mkdir(parents=True, exist_ok=True)
    
    ext = "md" if format == "markdown" else format
    filepath = export_dir / f"{filename}.{ext}"
    
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(content)
    
    return str(filepath)


def get_export_formats() -> List[str]:
    """Get list of available export formats."""
    return ["markdown", "html", "json", "txt"]
