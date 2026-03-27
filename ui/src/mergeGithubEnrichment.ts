import type { CategoriesState, Source } from "./types";

function normName(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function githubSlugFromUrl(url: string): string | null {
  const m = url.trim().match(/github\.com\/([^\/\s]+)\/([^\/\s\?#]+)/i);
  if (!m) return null;
  const repo = m[2].replace(/\.git$/i, "");
  return `${m[1]}/${repo}`.toLowerCase();
}

function parseLibs(raw: unknown): Record<string, unknown>[] | null {
  if (Array.isArray(raw)) return raw as Record<string, unknown>[];
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p as Record<string, unknown>[];
    } catch {
      /* ignore */
    }
  }
  return null;
}

function formatPushDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

/** Apply GitHub API fields over research output; no separate github_live in UI state. */
function overlayOverview(
  base: Record<string, unknown>,
  gh: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  const out = { ...base };
  const weekly =
    typeof out.weekly_downloads === "string" ? out.weekly_downloads.trim() : "";
  const researchStars =
    typeof out.github_stars === "string" ? out.github_stars.trim() : "";

  const ghOk = gh && typeof gh === "object" && !("error" in gh);
  const g = ghOk ? (gh as Record<string, unknown>) : null;

  if (g && typeof g.stars === "number") {
    const s = `${g.stars.toLocaleString()} stars`;
    out.stars_downloads = weekly ? `${s} · ${weekly}` : s;
  } else {
    const combined = [researchStars, weekly].filter(Boolean).join(" · ");
    if (combined) out.stars_downloads = combined;
  }

  if (g && g.license_spdx) {
    out.license = String(g.license_spdx);
  }

  if (g && g.languages && typeof g.languages === "object") {
    const langs = g.languages as Record<string, number>;
    const line = Object.entries(langs)
      .slice(0, 12)
      .map(([k, v]) => `${k} ${v}%`)
      .join(", ");
    if (line) out.language_runtime = line;
  }

  if (g) {
    if (typeof g.forks === "number") {
      out.repo_forks = g.forks.toLocaleString();
    }
    if (typeof g.open_issues === "number") {
      out.repo_open_issues = g.open_issues.toLocaleString();
    }
    if (typeof g.pushed_at === "string" && g.pushed_at.trim()) {
      out.repo_last_push = formatPushDate(g.pushed_at);
    }
    if (Array.isArray(g.topics) && g.topics.length) {
      out.repo_topics = (g.topics as string[]).join(", ");
    }
  }

  return out;
}

export interface GithubEnrichmentPayload {
  primary?: Record<string, unknown> | null;
  competitors?: Record<string, unknown>[];
  recent_commits?: Record<string, unknown>[];
  error?: string;
  used_token?: boolean;
}

/** Merge GitHub REST payload into overview, alternatives, and maintenance. */
export function mergeGithubEnrichment(
  prev: CategoriesState,
  payload: GithubEnrichmentPayload,
  sources: Source[] = []
): CategoriesState {
  const ghSources: Source[] = sources.map((s) => ({ ...s }));
  const seenUrls = new Set(
    prev.overview.sources.map((s) => s.url).filter(Boolean) as string[]
  );
  const newGhSources = ghSources.filter((s) => {
    if (!s.url || seenUrls.has(s.url)) return false;
    seenUrls.add(s.url);
    return true;
  });

  const overviewBase =
    prev.overview.data && typeof prev.overview.data === "object"
      ? { ...(prev.overview.data as Record<string, unknown>) }
      : {};

  const ghPrimary =
    !payload.error && payload.primary && typeof payload.primary === "object"
      ? (payload.primary as Record<string, unknown>)
      : null;
  const ghForOverlay =
    ghPrimary && !("error" in ghPrimary) ? ghPrimary : null;

  const nextOverview = {
    ...prev.overview,
    data: overlayOverview(overviewBase, ghForOverlay),
    sources:
      newGhSources.length > 0
        ? [...prev.overview.sources, ...newGhSources]
        : prev.overview.sources,
  };

  const altBase =
    prev.alternatives.data && typeof prev.alternatives.data === "object"
      ? { ...(prev.alternatives.data as Record<string, unknown>) }
      : null;

  let nextAlternatives = prev.alternatives;

  if (altBase && !payload.error) {
    const libs = parseLibs(altBase.competing_libraries);
    const competitors = payload.competitors || [];

    if (libs) {
      const enriched = libs.map((lib) => {
        const name = typeof lib.name === "string" ? lib.name : "";
        const url = typeof lib.url === "string" ? lib.url : "";
        const libSlug = url ? githubSlugFromUrl(url) : null;

        const match = competitors.find((c) => {
          const cn = typeof c.library_name === "string" ? c.library_name : "";
          const fn =
            typeof c.full_name === "string" ? c.full_name.toLowerCase() : "";
          if (cn && normName(cn) === normName(name)) return true;
          if (libSlug && fn === libSlug) return true;
          return false;
        }) as Record<string, unknown> | undefined;

        if (!match || match.error) {
          return { ...lib };
        }

        const next: Record<string, unknown> = { ...lib };
        if (typeof match.stars === "number") {
          next.stars = (match.stars as number).toLocaleString();
        }
        if (typeof match.forks === "number") {
          next.repo_forks = match.forks as number;
        }
        if (typeof match.open_issues === "number") {
          next.repo_open_issues = match.open_issues as number;
        }
        if (typeof match.pushed_at === "string" && (match.pushed_at as string).trim()) {
          next.repo_last_push = formatPushDate(match.pushed_at as string);
        }
        return next;
      });

      nextAlternatives = {
        ...prev.alternatives,
        data: { ...altBase, competing_libraries: enriched },
      };
    }
  }

  const maintBase =
    prev.maintenance.data && typeof prev.maintenance.data === "object"
      ? { ...(prev.maintenance.data as Record<string, unknown>) }
      : {};

  const commits = payload.recent_commits;
  const hasCommits = Array.isArray(commits) && commits.length > 0 && !payload.error;

  const nextMaintenance = {
    ...prev.maintenance,
    data: {
      ...maintBase,
      ...(hasCommits ? { recent_commits: commits } : {}),
    },
  };

  return {
    ...prev,
    overview: nextOverview,
    alternatives: nextAlternatives,
    maintenance: nextMaintenance,
  };
}
