"""Research task configurations for the 6 library intelligence categories."""

from datetime import date
from typing import Dict, Any, Optional


def _ecosystem_clause(ecosystem: Optional[str]) -> str:
    if not ecosystem or ecosystem.lower() in ("any", ""):
        return ""
    return f" (from the {ecosystem} ecosystem)"


def get_research_tasks(
    package_name: str, ecosystem: Optional[str] = None
) -> Dict[str, Dict[str, Any]]:
    """
    Return the 6 research category configs, each with a query and output_schema
    for the Tavily Research API.
    """
    eco = _ecosystem_clause(ecosystem)
    today = date.today().strftime("%B %d, %Y")

    return {
        # ── 1. Overview & Maturity ────────────────────────────────────────
        "overview": {
            "query": (
                f"As of {today}, provide a comprehensive overview of the open-source library or package "
                f"called {package_name}{eco}. Include: what it does and its core use case, "
                f"the GitHub repository URL, a direct URL to the package on its registry "
                f"(npmjs.com/package/..., pypi.org/project/..., crates.io/crates/..., etc.), "
                f"and project homepage/docs URL, "
                f"who maintains it (individual or organization), GitHub stars count, "
                f"weekly or monthly download count from the package registry, "
                f"release cadence (how often new versions ship), current stable version, "
                f"license type, and any known funding or sponsorship (e.g. OpenCollective, GitHub Sponsors, "
                f"corporate backing). Also note the programming language and minimum runtime version required."
            ),
            "output_schema": {
                "properties": {
                    "tagline": {
                        "type": "string",
                        "description": "A single-sentence tagline summarizing what the library does (max 15 words)",
                    },
                    "description": {
                        "type": "string",
                        "description": "What the library does — its core purpose and primary use case in 2-3 sentences",
                    },
                    "repo_url": {
                        "type": "string",
                        "description": "GitHub or GitLab repository URL (e.g. 'https://github.com/org/repo')",
                    },
                    "registry_url": {
                        "type": "string",
                        "description": "Canonical package page on the registry: npm (https://www.npmjs.com/package/name), PyPI (https://pypi.org/project/name/), crates.io, RubyGems, NuGet, etc. Empty string if unknown.",
                    },
                    "homepage_url": {
                        "type": "string",
                        "description": "Project homepage or documentation URL (e.g. 'https://docs.example.com'). Use the repo URL if no separate homepage exists.",
                    },
                    "maintainers": {
                        "type": "string",
                        "description": "Who maintains the project — individual names, GitHub org, or company. Include key contributors if relevant.",
                    },
                    "github_stars": {
                        "type": "string",
                        "description": "GitHub stars count as a short string (e.g. '130k', '12.5k', '850')",
                    },
                    "weekly_downloads": {
                        "type": "string",
                        "description": "Weekly or monthly download count from the package registry (npm, PyPI, crates.io, etc.) as a short string (e.g. '51.8M weekly', '2.3M monthly')",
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
                        "description": "License type (MIT, Apache-2.0, GPL, etc.) — just the license identifier",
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
                "required": ["description", "summary", "repo_url"],
            },
        },
        # ── 2. Security & Vulnerabilities ─────────────────────────────────
        "security": {
            "query": (
                f"As of {today}, research the security posture of the open-source library {package_name}{eco}. "
                f"Focus on the most recent 6 - 12 months. Do not include CVEs that are older than 12 months."
                f"Find: known CVEs and their severity (critical, high, medium, low), the NVD or GitHub advisory URL for each, "
                f"and which version patched each vulnerability. "
                f"Research any history of supply-chain attacks or compromised releases, "
                f"typosquatting incidents, dependency tree risk (how many direct and transitive dependencies, "
                f"any known vulnerable dependencies), and whether the project follows security best practices "
                f"(signed releases, 2FA on maintainer accounts, security policy/SECURITY.md, "
                f"responsible disclosure process, automated vulnerability scanning)."
            ),
            "output_schema": {
                "properties": {
                    "risk_rating": {
                        "type": "string",
                        "description": "Overall security risk level as a single word: 'low', 'moderate', 'elevated', 'high', or 'critical'",
                    },
                    "known_cves": {
                        "type": "array",
                        "description": "Known CVEs affecting this library. Return an empty array if none found.",
                        "items": {
                            "type": "object",
                            "properties": {
                                "id": {
                                    "type": "string",
                                    "description": "CVE ID (e.g. 'CVE-2024-1234')",
                                },
                                "published_date": {
                                    "type": "string",
                                    "description": "Month and year the CVE was published, to help with sorting (e.g. 'January 2024')",
                                },
                                "severity": {
                                    "type": "string",
                                    "description": "One of: 'critical', 'high', 'medium', 'low'",
                                },
                                "description": {
                                    "type": "string",
                                    "description": "1-2 sentence explanation of the vulnerability",
                                },
                                "url": {
                                    "type": "string",
                                    "description": "Link to the NVD entry or GitHub Security Advisory page",
                                },
                                "patched_in": {
                                    "type": "string",
                                    "description": "Version that fixes this CVE (e.g. '1.2.3'), or 'unpatched'",
                                },
                            },
                        },
                    },
                    "supply_chain_risks": {
                        "type": "string",
                        "description": "Any history of supply-chain attacks, compromised releases, typosquatting, or malicious forks. Include the left-pad, colors, or similar incidents if relevant. Say 'No known supply-chain incidents' if clean.",
                    },
                    "dependency_count": {
                        "type": "string",
                        "description": "Dependency counts as a short string (e.g. '24 direct, 200+ transitive'). Include note if any transitive deps have known vulnerabilities.",
                    },
                    "dependency_analysis": {
                        "type": "string",
                        "description": "Qualitative assessment of the dependency tree health — are deps well-maintained? Any abandoned transitive deps? Pinned versions or floating?",
                    },
                    "security_practices": {
                        "type": "array",
                        "description": "Security best practices checklist. Return at least 5 items.",
                        "items": {
                            "type": "object",
                            "properties": {
                                "practice": {
                                    "type": "string",
                                    "description": "Practice name (e.g. 'SECURITY.md', 'Signed releases', '2FA enforcement', 'Responsible disclosure', 'Automated scanning', 'Dependency pinning')",
                                },
                                "status": {
                                    "type": "string",
                                    "description": "One of: 'yes', 'no', 'unknown'",
                                },
                                "detail": {
                                    "type": "string",
                                    "description": "Optional brief note with evidence",
                                },
                            },
                        },
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of the library's security posture in 2-3 sentences",
                    },
                },
                "required": ["summary", "risk_rating"],
            },
        },
        # ── 3. Maintenance & Health ───────────────────────────────────────
        "maintenance": {
            "query": (
                f"As of {today}, assess the maintenance health of the open-source library {package_name}{eco}. "
                f"Focus on the most recent 12 months. "
                f"Research: recent commit activity (provide approximate commit counts for the last 30, 90, and 365 days — "
                f"estimate if exact numbers are not available), "
                f"the date of the most recent release, "
                f"approximate total contributor count, "
                f"average time to respond to new issues (if quantitative data unavailable, "
                f"give a qualitative assessment: fast/moderate/slow based on visible evidence), "
                f"approximate issue open/closed ratio (estimate from the Issues tab if exact counts are unavailable), "
                f"pull request merge time and review practices, "
                f"bus factor (how many active maintainers — is it a single-person project?), "
                f"any signs of abandonment or deprecation (stale issues, unanswered PRs, "
                f"deprecation notices, archived repo status), "
                f"and whether there is a clear roadmap or changelog."
            ),
            "output_schema": {
                "properties": {
                    "health_rating": {
                        "type": "string",
                        "description": "Overall maintenance health as a single word: 'healthy', 'moderate', 'concerning', or 'inactive'",
                    },
                    "last_release_date": {
                        "type": "string",
                        "description": "Date of the most recent release (e.g. '2026-03-24' or 'March 24, 2026')",
                    },
                    "contributors_count": {
                        "type": "string",
                        "description": "Approximate total contributor count (e.g. '3,900+', '45', '12')",
                    },
                    "commit_activity": {
                        "type": "string",
                        "description": "Recent commit frequency with approximate numbers — e.g. '~50 commits in last 30d, ~180 in 90d, ~800 in 365d'. Estimate if exact numbers are not available. Note any significant slowdowns or acceleration.",
                    },
                    "issue_response_time": {
                        "type": "string",
                        "description": "Time for maintainers to respond to new issues. Provide quantitative data if available (e.g. 'median 2 days'), otherwise a qualitative assessment (e.g. 'Fast — most issues get a response within 48 hours based on recent activity').",
                    },
                    "open_closed_ratio": {
                        "type": "string",
                        "description": "Approximate ratio of open to closed issues and PRs. Estimate from the GitHub Issues tab if exact counts unavailable (e.g. '~800 open / ~15,000 closed').",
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
                "required": ["summary", "health_rating"],
            },
        },
        # ── 4. Alternatives & Comparison ──────────────────────────────────
        "alternatives": {
            "query": (
                f"As of {today}, research alternatives and competitors to the open-source library {package_name}{eco}. "
                f"Find: the main competing libraries that solve the same problem (include their GitHub URL or homepage and approximate star count), "
                f"comparison blog posts or benchmark articles (include article titles and URLs), "
                f"performance benchmarks between this library and its alternatives, "
                f"feature gaps — what does this library lack that alternatives provide (and vice versa), "
                f"and any notable migration guides from or to this library."
            ),
            "output_schema": {
                "properties": {
                    "competing_libraries": {
                        "type": "array",
                        "description": "Top 3-6 alternative libraries, most popular first.",
                        "items": {
                            "type": "object",
                            "properties": {
                                "name": {
                                    "type": "string",
                                    "description": "Library name",
                                },
                                "url": {
                                    "type": "string",
                                    "description": "GitHub repo or homepage URL",
                                },
                                "stars": {
                                    "type": "string",
                                    "description": "Approximate GitHub stars (e.g. '45k', '8.2k')",
                                },
                                "description": {
                                    "type": "string",
                                    "description": "1-2 sentence description",
                                },
                                "differentiator": {
                                    "type": "string",
                                    "description": f"How it differs from {package_name} — key strengths or trade-offs",
                                },
                            },
                        },
                    },
                    "comparison_highlights": {
                        "type": "string",
                        "description": "Key findings from comparison blog posts, articles, or community discussions comparing this library to alternatives. Include specific article titles and URLs where possible.",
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
        # ── 5. Community & Adoption ───────────────────────────────────────
        "community": {
            "query": (
                f"As of {today}, research the community sentiment and real-world adoption of the open-source "
                f"library {package_name}{eco}. Find: discussions on Hacker News, Reddit (r/programming, "
                f"r/javascript, r/python, r/rust, etc.), and developer forums about this library. "
                f"Look for: migration stories (people moving to or away from this library and why), "
                f"common complaints or pain points developers report (include the URL to the discussion thread for each), "
                f"notable companies or projects that use this library in production (include a source URL for each), "
                f"and overall developer sentiment (is it beloved, controversial, or divisive?)."
            ),
            "output_schema": {
                "properties": {
                    "sentiment_rating": {
                        "type": "string",
                        "description": 'Overall sentiment as a single word: "positive", "mixed", or "negative"',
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
                        "type": "array",
                        "description": "Recurring pain points or frustrations. 3-6 items. Empty array if none.",
                        "items": {
                            "type": "object",
                            "properties": {
                                "complaint": {
                                    "type": "string",
                                    "description": "The pain point or frustration",
                                },
                                "source_url": {
                                    "type": "string",
                                    "description": "URL to HN/Reddit/forum discussion, or empty string if unavailable",
                                },
                            },
                        },
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of community standing — how is this library perceived by the developer community?",
                    },
                },
                "required": ["summary"],
            },
        },
        # ── 6. Licensing & Compliance ─────────────────────────────────────
        "licensing": {
            "query": (
                f"As of {today}, research the licensing and compliance aspects of the open-source library {package_name}{eco} "
                f"for enterprise adoption and procurement. "
                f"Find: the exact license type and any dual-licensing or license changes in the project's history, "
                f"whether the license is permissive or copyleft and what that means for commercial use, "
                f"any known license compatibility issues with common enterprise stacks, "
                f"whether the project publishes a Software Bill of Materials (SBOM), "
                f"any export control or sanctions considerations, "
                f"whether a CLA (Contributor License Agreement) is required for contributions, "
                f"and any enterprise or commercial support options available."
            ),
            "output_schema": {
                "properties": {
                    "license_type": {
                        "type": "string",
                        "description": "The SPDX license identifier (e.g. 'MIT', 'Apache-2.0', 'GPL-3.0-only', 'BSL-1.1')",
                    },
                    "license_category": {
                        "type": "string",
                        "description": "One of: 'permissive', 'weak-copyleft', 'strong-copyleft', 'source-available', 'proprietary', 'dual-license'",
                    },
                    "commercial_use": {
                        "type": "string",
                        "description": "Can this library be used in commercial/proprietary products? What are the obligations (attribution, source disclosure, etc.)?",
                    },
                    "license_history": {
                        "type": "string",
                        "description": "Any license changes in the project's history (e.g. relicensing events like Elasticsearch BSL, Redis SSPL, etc.). Say 'No license changes' if the license has been stable.",
                    },
                    "sbom_available": {
                        "type": "string",
                        "description": "Whether the project publishes a Software Bill of Materials (SBOM) in CycloneDX or SPDX format. 'Yes', 'No', or 'Unknown'.",
                    },
                    "cla_required": {
                        "type": "string",
                        "description": "Whether contributors must sign a CLA (Contributor License Agreement). 'Yes', 'No', or 'Unknown'. Note if it's a CLA or DCO.",
                    },
                    "enterprise_support": {
                        "type": "string",
                        "description": "Available commercial/enterprise support options — paid support tiers, SLAs, consulting, managed hosting, or 'Community support only'.",
                    },
                    "compliance_concerns": {
                        "type": "string",
                        "description": "Any known compliance issues: export control restrictions, sanctions implications, patent clauses, or compatibility issues with other common licenses (GPL, LGPL, etc.). Say 'No known concerns' if clean.",
                    },
                    "summary": {
                        "type": "string",
                        "description": "Executive summary of licensing posture for enterprise adoption in 2-3 sentences — is this library safe to use in commercial products?",
                    },
                },
                "required": ["license_type", "license_category", "summary"],
            },
        },
    }
