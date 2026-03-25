"""Research task configurations for the 5 library intelligence categories."""

from datetime import date
from typing import Dict, Any, Optional


def _ecosystem_clause(ecosystem: Optional[str]) -> str:
    if not ecosystem or ecosystem.lower() in ("any", ""):
        return ""
    return f" (from the {ecosystem} ecosystem)"


def get_research_tasks(package_name: str, ecosystem: Optional[str] = None) -> Dict[str, Dict[str, Any]]:
    """
    Return the 5 research category configs, each with a query and output_schema
    for the Tavily Research API.
    """
    eco = _ecosystem_clause(ecosystem)
    today = date.today().strftime("%B %d, %Y")

    return {
        "overview": {
            "query": (
                f"As of {today}, provide a comprehensive overview of the open-source library or package "
                f"called {package_name}{eco}. Include: what it does and its core use case, "
                f"who maintains it (individual or organization), GitHub stars or package download counts, "
                f"release cadence (how often new versions ship), current stable version, "
                f"license type, and any known funding or sponsorship (e.g. OpenCollective, GitHub Sponsors, "
                f"corporate backing). Also note the programming language and minimum runtime version required."
            ),
            "output_schema": {
                "properties": {
                    "description": {
                        "type": "string",
                        "description": "What the library does — its core purpose and primary use case in 2-3 sentences",
                    },
                    "maintainers": {
                        "type": "string",
                        "description": "Who maintains the project — individual names, GitHub org, or company. Include key contributors if relevant.",
                    },
                    "stars_downloads": {
                        "type": "string",
                        "description": "GitHub stars count and/or weekly/monthly package download numbers from the registry (npm, PyPI, crates.io, etc.)",
                    },
                    "current_version": {
                        "type": "string",
                        "description": "Current stable version number and its release date",
                    },
                    "release_cadence": {
                        "type": "string",
                        "description": "How frequently new versions are released — e.g. weekly, monthly, quarterly, or sporadic",
                    },
                    "license": {
                        "type": "string",
                        "description": "License type (MIT, Apache-2.0, GPL, etc.) and any notable licensing considerations",
                    },
                    "funding": {
                        "type": "string",
                        "description": "Known funding sources: corporate sponsorship, OpenCollective, GitHub Sponsors, grants, or 'No known funding'",
                    },
                    "language_runtime": {
                        "type": "string",
                        "description": "Programming language and minimum runtime/compiler version required (e.g. 'Python 3.8+', 'Node.js 18+', 'Rust 1.70+')",
                    },
                    "summary": {
                        "type": "string",
                        "description": "A concise 2-3 sentence executive summary of the library's maturity and standing in its ecosystem",
                    },
                },
                "required": ["description", "summary"],
            },
        },
        "security": {
            "query": (
                f"As of {today}, research the security posture of the open-source library {package_name}{eco}. "
                f"Find: known CVEs and their severity (critical, high, medium, low), "
                f"GitHub Security Advisories, any history of supply-chain attacks or compromised releases, "
                f"typosquatting incidents, dependency tree risk (how many transitive dependencies, "
                f"any known vulnerable dependencies), and whether the project follows security best practices "
                f"(signed releases, 2FA on maintainer accounts, security policy/SECURITY.md, "
                f"responsible disclosure process)."
            ),
            "output_schema": {
                "properties": {
                    "known_cves": {
                        "type": "string",
                        "description": (
                            "JSON array of known CVE objects. Each object has keys: "
                            "\"id\" (string, CVE ID like \"CVE-2024-1234\"), "
                            "\"severity\" (string, one of: \"critical\", \"high\", \"medium\", \"low\"), "
                            "\"description\" (string, 1-2 sentence explanation of the vulnerability). "
                            "Return \"[]\" if no known CVEs found."
                        ),
                    },
                    "advisories": {
                        "type": "string",
                        "description": "GitHub Security Advisories or other advisory database entries related to this package",
                    },
                    "supply_chain_risks": {
                        "type": "string",
                        "description": "Any history of supply-chain attacks, compromised releases, typosquatting, or malicious forks. Include the left-pad, colors, or similar incidents if relevant.",
                    },
                    "dependency_analysis": {
                        "type": "string",
                        "description": "Transitive dependency count, any known vulnerable dependencies, and overall dependency tree health",
                    },
                    "security_practices": {
                        "type": "string",
                        "description": (
                            "JSON array of security practice objects. Each object has keys: "
                            "\"practice\" (string, e.g. \"SECURITY.md\", \"Signed releases\", \"2FA enforcement\", "
                            "\"Responsible disclosure\", \"Automated scanning\"), "
                            "\"status\" (string, one of: \"yes\", \"no\", \"unknown\"), "
                            "\"detail\" (string, optional brief note). "
                            "Return at least 4-5 common practices."
                        ),
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of the library's security posture in 2-3 sentences",
                    },
                },
                "required": ["summary"],
            },
        },
        "maintenance": {
            "query": (
                f"As of {today}, assess the maintenance health of the open-source library {package_name}{eco}. "
                f"Research: recent commit activity (commits in last 30/90/365 days), "
                f"average time to respond to new issues, issue open/closed ratio, "
                f"pull request merge time and review practices, "
                f"bus factor (how many active maintainers are there — is it a single-person project?), "
                f"any signs of abandonment or deprecation (stale issues, unanswered PRs, "
                f"deprecation notices, archived repo status), "
                f"and whether there is a clear roadmap or changelog."
            ),
            "output_schema": {
                "properties": {
                    "commit_activity": {
                        "type": "string",
                        "description": "Recent commit frequency — commits in last 30, 90, and 365 days. Note any significant slowdowns or acceleration.",
                    },
                    "issue_response_time": {
                        "type": "string",
                        "description": "Median or average time for maintainers to respond to new issues. Note if issues go unanswered.",
                    },
                    "open_closed_ratio": {
                        "type": "string",
                        "description": "Ratio of open to closed issues and PRs. Include total counts if available.",
                    },
                    "bus_factor": {
                        "type": "string",
                        "description": "Number of active maintainers/contributors. Is this a single-person project or backed by a team? Name key contributors if known.",
                    },
                    "deprecation_signals": {
                        "type": "string",
                        "description": "Any signs of abandonment: archived repo, deprecation notices, long periods of inactivity, maintainer statements about stepping away. Say 'No deprecation signals' if healthy.",
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of maintenance health in 2-3 sentences — is this library actively maintained and likely to stay that way?",
                    },
                },
                "required": ["summary"],
            },
        },
        "alternatives": {
            "query": (
                f"As of {today}, research alternatives and competitors to the open-source library {package_name}{eco}. "
                f"Find: the main competing libraries that solve the same problem, "
                f"comparison blog posts or benchmark articles, "
                f"performance benchmarks between this library and its alternatives, "
                f"feature gaps — what does this library lack that alternatives provide (and vice versa), "
                f"and any notable migration guides from or to this library."
            ),
            "output_schema": {
                "properties": {
                    "competing_libraries": {
                        "type": "string",
                        "description": (
                            "JSON array of competing library objects. Each object has keys: "
                            "\"name\" (string, library name), "
                            "\"description\" (string, 1-2 sentence description of what it does), "
                            "\"differentiator\" (string, how it differs from " + package_name + " — key strengths or trade-offs). "
                            "List the top 3-6 alternatives, most popular first."
                        ),
                    },
                    "comparison_highlights": {
                        "type": "string",
                        "description": "Key findings from comparison blog posts, articles, or community discussions comparing this library to alternatives",
                    },
                    "benchmarks": {
                        "type": "string",
                        "description": "Performance benchmarks comparing this library to alternatives — speed, memory usage, bundle size, etc. Say 'No benchmarks found' if none exist.",
                    },
                    "feature_gaps": {
                        "type": "string",
                        "description": "Notable features this library lacks that alternatives provide, and unique features this library has that others don't",
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of competitive landscape — when should someone choose this library vs alternatives?",
                    },
                },
                "required": ["competing_libraries", "summary"],
            },
        },
        "community": {
            "query": (
                f"As of {today}, research the community sentiment and real-world adoption of the open-source "
                f"library {package_name}{eco}. Find: discussions on Hacker News, Reddit (r/programming, "
                f"r/javascript, r/python, r/rust, etc.), and developer forums about this library. "
                f"Look for: migration stories (people moving to or away from this library and why), "
                f"common complaints or pain points developers report, "
                f"notable companies or projects that use this library in production, "
                f"and overall developer sentiment (is it beloved, controversial, or divisive?)."
            ),
            "output_schema": {
                "properties": {
                    "sentiment_rating": {
                        "type": "string",
                        "description": "Overall sentiment as a single word: \"positive\", \"mixed\", or \"negative\"",
                    },
                    "sentiment": {
                        "type": "string",
                        "description": "Overall developer sentiment from HN, Reddit, Twitter/X, and forums. Is the library beloved, controversial, or divisive? Include specific examples of praise and criticism.",
                    },
                    "migration_stories": {
                        "type": "string",
                        "description": "Notable migration stories — developers moving to or away from this library. Include the reasons why they migrated.",
                    },
                    "common_complaints": {
                        "type": "string",
                        "description": (
                            "JSON array of strings. Each string is a recurring pain point or frustration "
                            "developers report about this library. List 3-6 items. "
                            "Return \"[]\" if no significant complaints found."
                        ),
                    },
                    "notable_users": {
                        "type": "string",
                        "description": (
                            "JSON array of strings. Each string is a notable company, project, or framework "
                            "that uses this library in production. List 4-8 items. "
                            "Return \"[]\" if no notable users found."
                        ),
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of community standing — how is this library perceived by the developer community?",
                    },
                },
                "required": ["summary"],
            },
        },
    }
