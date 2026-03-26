"""Fetch deterministic repository metrics from the GitHub REST API."""

from __future__ import annotations

import json
import logging
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx

logger = logging.getLogger(__name__)

GITHUB_API = "https://api.github.com"
MAX_COMPETITORS = 6
RECENT_COMMITS = 18
REQUEST_TIMEOUT = 25.0

_REPO_PATH = re.compile(
    r"github\.com\/([^\/\s]+)\/([^\/\s\?#]+)",
    re.IGNORECASE,
)


def parse_github_repo_url(url: str) -> Optional[Tuple[str, str]]:
    """Return (owner, repo) for a github.com URL, or None."""
    if not url or not isinstance(url, str):
        return None
    m = _REPO_PATH.search(url.strip())
    if not m:
        return None
    owner, repo = m.group(1), m.group(2)
    repo = repo.removesuffix(".git")
    if not owner or not repo:
        return None
    return (owner, repo)


def _headers(token: Optional[str]) -> Dict[str, str]:
    h = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token and token.strip():
        t = token.strip()
        # Classic PATs (ghp_); fine-grained and OAuth typically use Bearer
        if t.startswith("ghp_"):
            h["Authorization"] = f"token {t}"
        else:
            h["Authorization"] = f"Bearer {t}"
    return h


def _language_percentages(langs: Dict[str, int]) -> Dict[str, float]:
    if not langs:
        return {}
    total = sum(langs.values())
    if total <= 0:
        return {}
    return {k: round(100.0 * v / total, 1) for k, v in sorted(langs.items(), key=lambda x: -x[1])}


async def _fetch_repo(
    client: httpx.AsyncClient,
    owner: str,
    repo: str,
    token: Optional[str],
) -> Dict[str, Any]:
    r = await client.get(f"{GITHUB_API}/repos/{owner}/{repo}", headers=_headers(token))
    if r.status_code == 404:
        return {"error": "not_found", "full_name": f"{owner}/{repo}"}
    r.raise_for_status()
    data = r.json()
    langs_r = await client.get(
        f"{GITHUB_API}/repos/{owner}/{repo}/languages",
        headers=_headers(token),
    )
    languages: Dict[str, float] = {}
    if langs_r.status_code == 200:
        languages = _language_percentages(langs_r.json())

    lic = data.get("license") or {}
    topics = data.get("topics") or []

    return {
        "full_name": data.get("full_name", f"{owner}/{repo}"),
        "html_url": data.get("html_url", f"https://github.com/{owner}/{repo}"),
        "description": data.get("description") or "",
        "stars": data.get("stargazers_count", 0),
        "forks": data.get("forks_count", 0),
        "open_issues": data.get("open_issues_count", 0),
        "default_branch": data.get("default_branch", ""),
        "pushed_at": data.get("pushed_at") or "",
        "created_at": data.get("created_at") or "",
        "topics": topics if isinstance(topics, list) else [],
        "license_spdx": lic.get("spdx_id") or "",
        "languages": languages,
    }


async def _fetch_recent_commits(
    client: httpx.AsyncClient,
    owner: str,
    repo: str,
    token: Optional[str],
    limit: int = RECENT_COMMITS,
) -> List[Dict[str, Any]]:
    """Latest commits on the default branch (best-effort)."""
    lim = max(1, min(limit, 100))
    try:
        r = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/commits",
            params={"per_page": lim},
            headers=_headers(token),
        )
        if r.status_code != 200:
            return []
        out: List[Dict[str, Any]] = []
        for c in r.json():
            if not isinstance(c, dict):
                continue
            commit = c.get("commit") or {}
            msg = (commit.get("message") or "").strip().split("\n")[0][:140]
            c_author = commit.get("author") or {}
            author_name = (c_author.get("name") or "").strip() or "unknown"
            date = (c_author.get("date") or "").strip()
            sha = (c.get("sha") or "")[:7]
            url = (c.get("html_url") or "").strip()
            if sha or msg:
                out.append(
                    {
                        "sha": sha,
                        "message": msg,
                        "author": author_name,
                        "date": date,
                        "url": url,
                    }
                )
        return out
    except Exception:
        logger.exception("Failed to list commits for %s/%s", owner, repo)
        return []


async def gather_github_enrichment(
    overview_data: Dict[str, Any],
    alternatives_data: Dict[str, Any],
    token: Optional[str],
) -> Tuple[Dict[str, Any], List[Dict[str, str]]]:
    """
    Build primary + competitor repo stats from structured Tavily outputs.
    Returns (payload, synthetic_sources for attribution).
    """
    sources: List[Dict[str, str]] = []
    seen: set[str] = set()

    primary_slugs: List[Tuple[str, str, str]] = []  # owner, repo, label
    repo_url = overview_data.get("repo_url")
    if isinstance(repo_url, str):
        parsed = parse_github_repo_url(repo_url)
        if parsed:
            o, r = parsed
            key = f"{o}/{r}".lower()
            seen.add(key)
            primary_slugs.append((o, r, "primary"))
            sources.append(
                {
                    "title": f"GitHub: {o}/{r}",
                    "url": f"https://github.com/{o}/{r}",
                }
            )

    competing = alternatives_data.get("competing_libraries")
    if isinstance(competing, str):
        try:
            competing = json.loads(competing)
        except (json.JSONDecodeError, TypeError):
            competing = []
    if not isinstance(competing, list):
        competing = []

    competitor_jobs: List[Tuple[str, str, str]] = []  # owner, repo, display_name
    for item in competing[:MAX_COMPETITORS]:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip() or "Unknown"
        url = item.get("url")
        if not isinstance(url, str):
            continue
        parsed = parse_github_repo_url(url)
        if not parsed:
            continue
        o, r = parsed
        key = f"{o}/{r}".lower()
        if key in seen:
            continue
        seen.add(key)
        competitor_jobs.append((o, r, name))
        sources.append(
            {
                "title": f"GitHub: {o}/{r}",
                "url": f"https://github.com/{o}/{r}",
            }
        )

    primary_out: Optional[Dict[str, Any]] = None
    competitors_out: List[Dict[str, Any]] = []
    recent_commits: List[Dict[str, Any]] = []

    if not primary_slugs and not competitor_jobs:
        return (
            {
                "primary": None,
                "competitors": [],
                "recent_commits": [],
                "used_token": bool(token and token.strip()),
            },
            [],
        )

    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        for o, r, _ in primary_slugs:
            try:
                primary_out = await _fetch_repo(client, o, r, token)
                if "error" in primary_out:
                    primary_out["label"] = "Primary (from report)"
                else:
                    recent_commits = await _fetch_recent_commits(client, o, r, token)
            except httpx.HTTPStatusError as e:
                logger.warning("GitHub API error for %s/%s: %s", o, r, e)
                primary_out = {
                    "error": "http_error",
                    "detail": str(e.response.status_code),
                    "full_name": f"{o}/{r}",
                    "html_url": f"https://github.com/{o}/{r}",
                    "label": "Primary (from report)",
                }
            except Exception as e:
                logger.exception("GitHub fetch failed for %s/%s", o, r)
                primary_out = {
                    "error": "fetch_failed",
                    "detail": str(e),
                    "full_name": f"{o}/{r}",
                    "html_url": f"https://github.com/{o}/{r}",
                    "label": "Primary (from report)",
                }

        for o, r, display_name in competitor_jobs:
            try:
                row = await _fetch_repo(client, o, r, token)
                row["library_name"] = display_name
                competitors_out.append(row)
            except httpx.HTTPStatusError as e:
                competitors_out.append(
                    {
                        "library_name": display_name,
                        "error": "http_error",
                        "detail": str(e.response.status_code),
                        "full_name": f"{o}/{r}",
                        "html_url": f"https://github.com/{o}/{r}",
                    }
                )
            except Exception as e:
                logger.exception("GitHub fetch failed for competitor %s/%s", o, r)
                competitors_out.append(
                    {
                        "library_name": display_name,
                        "error": "fetch_failed",
                        "detail": str(e),
                        "full_name": f"{o}/{r}",
                        "html_url": f"https://github.com/{o}/{r}",
                    }
                )

    return (
        {
            "primary": primary_out,
            "competitors": competitors_out,
            "recent_commits": recent_commits,
            "used_token": bool(token and token.strip()),
        },
        sources,
    )
