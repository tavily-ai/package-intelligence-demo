"""Parallel fan-out orchestrator — runs 5 research categories concurrently."""

import json
import asyncio
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import AsyncGenerator, Dict, Any, List, Optional

from .tavily_stream import stream_tavily_research
from .event_handler import process_stream_event
from ..research_tasks import get_research_tasks
from ..github_enrichment import gather_github_enrichment

logger = logging.getLogger(__name__)

# --- Debug logging -----------------------------------------------------------
LOG_DIR = Path(__file__).resolve().parent.parent.parent / "logs"


def _write_category_log(
    package_name: str,
    category: str,
    raw_accumulated: Dict[str, str],
    parsed_data: Dict[str, Any],
    sources: List[Dict[str, Any]],
):
    """Append one JSON line per category completion to logs/<package>_<timestamp>.jsonl"""
    try:
        LOG_DIR.mkdir(parents=True, exist_ok=True)
        safe_name = "".join(c if c.isalnum() or c in "-_" else "_" for c in package_name)
        ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        log_path = LOG_DIR / f"{safe_name}_{ts}.jsonl"

        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "package": package_name,
            "category": category,
            "raw_accumulated": raw_accumulated,
            "parsed_data": parsed_data,
            "source_count": len(sources),
        }
        with open(log_path, "a") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
        logger.info(f"Logged {category} result → {log_path}")
    except Exception as e:
        logger.warning(f"Failed to write debug log for {category}: {e}")

CATEGORIES = [
    "overview",
    "security",
    "maintenance",
    "alternatives",
    "community",
    "licensing",
]

CATEGORY_LABELS = {
    "overview": "Overview & Maturity",
    "security": "Security & Vulnerabilities",
    "maintenance": "Maintenance & Health",
    "alternatives": "Alternatives & Comparison",
    "community": "Community & Adoption",
    "licensing": "Licensing & Compliance",
    "github_data": "GitHub metrics (API)",
}


async def _research_category(
    category: str,
    query: str,
    output_schema: Dict[str, Any],
    api_key: str,
    event_queue: asyncio.Queue,
    package_name: str = "",
):
    """Run a single category research and push events onto the shared queue."""
    accumulated_content: Dict[str, str] = {}
    all_sources: List[Dict[str, Any]] = []

    try:
        async for event_data in stream_tavily_research(
            api_key=api_key,
            query=query,
            output_schema=output_schema,
        ):
            if isinstance(event_data, dict):
                if event_data.get("type") == "error":
                    await event_queue.put(
                        f'data: {json.dumps({"type": "error", "category": category, "message": event_data.get("message", "Unknown error")})}\n\n'
                    )
                    return

                for sse_event in process_stream_event(event_data, category, accumulated_content, all_sources):
                    await event_queue.put(sse_event)

        # De-duplicate sources by URL
        seen_urls = set()
        unique_sources = []
        for s in all_sources:
            url = s.get("url", "")
            if url and url not in seen_urls:
                seen_urls.add(url)
                unique_sources.append({"title": s.get("title", ""), "url": url, "favicon": s.get("favicon")})

        # Parse accumulated content — try to JSON-decode string values
        parsed = {}
        for k, v in accumulated_content.items():
            try:
                parsed[k] = json.loads(v)
            except (json.JSONDecodeError, TypeError):
                parsed[k] = v

        # Debug log: write raw + parsed data to logs/
        _write_category_log(
            package_name=package_name,
            category=category,
            raw_accumulated=dict(accumulated_content),
            parsed_data=parsed,
            sources=unique_sources,
        )

        await event_queue.put(
            f'data: {json.dumps({"type": "category_complete", "category": category, "data": parsed, "sources": unique_sources})}\n\n'
        )

    except Exception as e:
        logger.error(f"Error researching {category}: {e}")
        await event_queue.put(
            f'data: {json.dumps({"type": "error", "category": category, "message": str(e)})}\n\n'
        )


async def run_library_research(
    package_name: str,
    ecosystem: Optional[str],
    api_key: str,
) -> AsyncGenerator[str, None]:
    """
    Fan-out 5 parallel Tavily Research streams and merge events into a single SSE stream.
    """
    tasks_config = get_research_tasks(package_name, ecosystem)

    # Start event (includes Tavily lanes + post-processed GitHub API section)
    yield f'data: {json.dumps({"type": "start", "categories": list(CATEGORY_LABELS.values()), "package_name": package_name})}\n\n'

    event_queue: asyncio.Queue = asyncio.Queue()

    # Launch all 5 categories in parallel
    async_tasks = []
    for cat in CATEGORIES:
        cfg = tasks_config[cat]
        task = asyncio.create_task(
            _research_category(
                category=cat,
                query=cfg["query"],
                output_schema=cfg["output_schema"],
                api_key=api_key,
                event_queue=event_queue,
                package_name=package_name,
            )
        )
        async_tasks.append(task)

    # Merge events from all categories
    active = set(range(len(async_tasks)))
    completed_categories: Dict[str, Dict[str, Any]] = {}
    all_category_sources: Dict[str, List[Dict[str, Any]]] = {}

    while active:
        try:
            event = await asyncio.wait_for(event_queue.get(), timeout=0.1)

            # Track category_complete events for the final summary
            if event.startswith("data: "):
                try:
                    ev = json.loads(event[6:].strip())
                    if ev.get("type") == "category_complete":
                        cat = ev["category"]
                        completed_categories[cat] = ev.get("data", {})
                        all_category_sources[cat] = ev.get("sources", [])
                except (json.JSONDecodeError, KeyError):
                    pass

            yield event

        except asyncio.TimeoutError:
            done_indices = [i for i in active if async_tasks[i].done()]
            for i in done_indices:
                active.remove(i)

            if not active:
                # Drain remaining
                while not event_queue.empty():
                    try:
                        event = event_queue.get_nowait()
                        if event.startswith("data: "):
                            try:
                                ev = json.loads(event[6:].strip())
                                if ev.get("type") == "category_complete":
                                    cat = ev["category"]
                                    completed_categories[cat] = ev.get("data", {})
                                    all_category_sources[cat] = ev.get("sources", [])
                            except (json.JSONDecodeError, KeyError):
                                pass
                        yield event
                    except asyncio.QueueEmpty:
                        break
                break

    # Wait for all tasks
    await asyncio.gather(*async_tasks, return_exceptions=True)

    # Deterministic GitHub REST enrichment (primary repo + competitor repos from Tavily output)
    github_token = os.getenv("GITHUB_TOKEN") or os.getenv("GITHUB_API_TOKEN")
    ov = completed_categories.get("overview") or {}
    alt = completed_categories.get("alternatives") or {}
    yield f'data: {json.dumps({"type": "progress", "category": "github_data", "message": "Fetching repository data from GitHub…", "phase": "searching"})}\n\n'
    try:
        gh_payload, gh_sources = await gather_github_enrichment(ov, alt, github_token)
        completed_categories["github_data"] = gh_payload
        all_category_sources["github_data"] = gh_sources
        yield f'data: {json.dumps({"type": "category_complete", "category": "github_data", "data": gh_payload, "sources": gh_sources})}\n\n'
    except Exception as e:
        logger.error("GitHub enrichment failed: %s", e)
        err_payload = {
            "primary": None,
            "competitors": [],
            "used_token": bool(github_token and github_token.strip()),
            "note": "",
            "error": str(e),
        }
        completed_categories["github_data"] = err_payload
        all_category_sources["github_data"] = []
        yield f'data: {json.dumps({"type": "category_complete", "category": "github_data", "data": err_payload, "sources": []})}\n\n'

    # Final complete event with all data
    yield f'data: {json.dumps({"type": "complete", "data": {"package_name": package_name, "ecosystem": ecosystem, **completed_categories}, "sources": all_category_sources})}\n\n'
