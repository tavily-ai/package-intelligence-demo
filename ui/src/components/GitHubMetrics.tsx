import { Star, GitFork, CircleDot, ExternalLink, Tag, AlertCircle } from "lucide-react";

interface Props {
  data: Record<string, any>;
}

interface RepoRow {
  full_name?: string;
  html_url?: string;
  description?: string;
  stars?: number;
  forks?: number;
  open_issues?: number;
  default_branch?: string;
  pushed_at?: string;
  created_at?: string;
  topics?: string[];
  license_spdx?: string;
  languages?: Record<string, number>;
  library_name?: string;
  label?: string;
  error?: string;
  detail?: string;
}

function formatIso(iso?: string) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function RepoCard({ row, title }: { row: RepoRow; title: string }) {
  const err = row.error;
  if (err) {
    return (
      <div className="p-3 rounded-lg glass-subtle border border-red-500/20">
        <div className="flex items-center gap-2 text-red-400 text-sm font-medium mb-1">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {title}
        </div>
        <p className="text-[12px] text-ink-400 font-mono break-all">
          {row.full_name || row.html_url || "Repository"}
          {row.detail ? ` · ${row.detail}` : ""}
        </p>
      </div>
    );
  }

  const href = row.html_url;
  const langs = row.languages
    ? Object.entries(row.languages).slice(0, 6)
    : [];

  return (
    <div className="p-3 rounded-lg glass-subtle">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[14px] text-accent-400 font-semibold hover:underline inline-flex items-center gap-1"
          >
            {row.full_name || title}
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="font-mono text-[14px] text-ink-100 font-semibold">
            {row.full_name || title}
          </span>
        )}
        <span className="text-[10px] uppercase tracking-wider text-ink-500">{title}</span>
      </div>

      {row.description ? (
        <p className="text-[13px] text-ink-300 leading-relaxed mb-3">{row.description}</p>
      ) : null}

      <div className="flex flex-wrap gap-3 text-[12px] text-ink-400 font-mono">
        {typeof row.stars === "number" && (
          <span className="inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-400" />
            {row.stars.toLocaleString()} stars
          </span>
        )}
        {typeof row.forks === "number" && (
          <span className="inline-flex items-center gap-1">
            <GitFork className="w-3.5 h-3.5 text-ink-500" />
            {row.forks.toLocaleString()} forks
          </span>
        )}
        {typeof row.open_issues === "number" && (
          <span className="inline-flex items-center gap-1">
            <CircleDot className="w-3.5 h-3.5 text-sky-400" />
            {row.open_issues.toLocaleString()} open issues
          </span>
        )}
      </div>

      <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
        {row.default_branch ? (
          <div>
            <dt className="text-ink-500 text-[10px] uppercase tracking-wider">Default branch</dt>
            <dd className="text-ink-200 font-mono">{row.default_branch}</dd>
          </div>
        ) : null}
        {row.pushed_at ? (
          <div>
            <dt className="text-ink-500 text-[10px] uppercase tracking-wider">Last push</dt>
            <dd className="text-ink-200">{formatIso(row.pushed_at)}</dd>
          </div>
        ) : null}
        {row.created_at ? (
          <div>
            <dt className="text-ink-500 text-[10px] uppercase tracking-wider">Created</dt>
            <dd className="text-ink-200">{formatIso(row.created_at)}</dd>
          </div>
        ) : null}
        {row.license_spdx ? (
          <div>
            <dt className="text-ink-500 text-[10px] uppercase tracking-wider">License (GitHub)</dt>
            <dd className="text-ink-200 font-mono">{row.license_spdx}</dd>
          </div>
        ) : null}
      </dl>

      {row.topics && row.topics.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {row.topics.slice(0, 12).map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-ink-300"
            >
              <Tag className="w-2.5 h-2.5 opacity-70" />
              {t}
            </span>
          ))}
        </div>
      ) : null}

      {langs.length > 0 ? (
        <div className="mt-3 pt-2 border-t border-white/10">
          <p className="text-[10px] text-ink-500 uppercase tracking-wider mb-1.5">Languages</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-400 font-mono">
            {langs.map(([name, pct]) => (
              <span key={name}>
                {name}{" "}
                <span className="text-accent-400/90">{pct}%</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function GitHubMetrics({ data }: Props) {
  const primary = data.primary as RepoRow | null | undefined;
  const competitors = (data.competitors || []) as RepoRow[];
  const note = typeof data.note === "string" ? data.note.trim() : "";
  const topError = typeof data.error === "string" ? data.error : "";

  if (topError) {
    return (
      <div className="space-y-3">
        <div className="p-3 rounded-lg glass-subtle border border-red-500/20 flex items-start gap-2 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>GitHub enrichment failed: {topError}</span>
        </div>
      </div>
    );
  }

  if (!primary && competitors.length === 0) {
    const msg =
      note ||
      "No GitHub repositories were linked from the research output, or URLs were not parseable.";
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink-300 leading-relaxed">{msg}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-[11px] text-ink-500 leading-relaxed border-l-2 border-accent-400/60 pl-3">
        Live data from the{" "}
        <a
          href="https://docs.github.com/en/rest"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-400 hover:underline"
        >
          GitHub REST API
        </a>
        . Stars, forks, and language breakdown are deterministic; compare with the overview section for
        research-estimated metrics.
      </p>

      {note ? (
        <p className="text-[12px] text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2">
          {note}
        </p>
      ) : null}

      {primary ? (
        <div>
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Primary repository
          </p>
          <RepoCard row={primary} title={primary.label || "Primary"} />
        </div>
      ) : null}

      {competitors.length > 0 ? (
        <div>
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Competitors (from alternatives)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {competitors.map((c, i) => (
              <RepoCard
                key={`${c.full_name || c.library_name || i}`}
                row={c}
                title={c.library_name || "Competitor"}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
