import { ExternalLink } from "lucide-react";
import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

interface CommitRow {
  sha?: string;
  message?: string;
  author?: string;
  date?: string;
  url?: string;
}

function parseCommits(raw: unknown): CommitRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((c) => c && typeof c === "object") as CommitRow[];
}

function formatCommitDate(iso?: string) {
  if (!iso || typeof iso !== "string") return "";
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function Maintenance({ data }: Props) {
  const commits = parseCommits(data.recent_commits);

  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {commits.length > 0 && (
        <div>
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Recent commits
          </p>
          <ul className="space-y-2.5 min-w-0">
            {commits.map((c, i) => {
              const meta = [c.author, formatCommitDate(c.date)].filter(Boolean).join(" · ");
              const key = `${c.sha || "c"}-${i}`;
              const body = (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    {c.sha ? (
                      <span className="font-mono text-[12px] text-accent-400/95 shrink-0">{c.sha}</span>
                    ) : null}
                    {c.url ? (
                      <ExternalLink className="w-3 h-3 text-ink-500 shrink-0 translate-y-0.5" aria-hidden />
                    ) : null}
                    <span className="text-[13px] text-ink-200 min-w-0 break-words flex-1">
                      {c.message || "—"}
                    </span>
                  </div>
                  {meta ? (
                    <p className="text-[11px] text-ink-500 mt-0.5 pl-0">{meta}</p>
                  ) : null}
                </>
              );
              return (
                <li key={key} className="pl-2 border-l-2 border-white/15">
                  {c.url ? (
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-md -ml-1 pl-1 py-0.5 hover:bg-white/5 transition-colors"
                    >
                      {body}
                    </a>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Commit activity" value={data.commit_activity} />
        <InfoBlock label="Issue response time" value={data.issue_response_time} />
        <InfoBlock label="Open / closed ratio" value={data.open_closed_ratio} />
        <InfoBlock label="Bus factor" value={data.bus_factor} />
        <InfoBlock label="Deprecation signals" value={data.deprecation_signals} />
      </div>
    </div>
  );
}
