import { ArrowRight, Star, ExternalLink, GitFork, CircleDot } from "lucide-react";
import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

interface Alternative {
  name: string;
  url?: string;
  stars?: string;
  description: string;
  differentiator: string;
  repo_forks?: number;
  repo_open_issues?: number;
  repo_last_push?: string;
}

function toArray<T>(raw: any): T[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } catch {}
  }
  return null;
}

function AlternativeCard({ alt }: { alt: Alternative }) {
  const hasMeta =
    alt.repo_forks != null ||
    alt.repo_open_issues != null ||
    (alt.repo_last_push && alt.repo_last_push.length > 0);

  return (
    <div className="p-3 rounded-lg glass-subtle">
      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
        {alt.url ? (
          <a href={alt.url} target="_blank" rel="noopener noreferrer"
            className="font-mono text-[14px] text-accent-400 font-semibold hover:underline flex items-center gap-1">
            {alt.name}
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="font-mono text-[14px] text-ink-100 font-semibold">{alt.name}</span>
        )}
        {alt.stars && (
          <span className="inline-flex items-center gap-1 text-[11px] text-ink-400 font-mono">
            <Star className="w-3 h-3 text-yellow-500" />
            {alt.stars}
          </span>
        )}
      </div>
      {hasMeta && (
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-500 font-mono mb-2">
          {alt.repo_forks != null && (
            <span className="inline-flex items-center gap-1">
              <GitFork className="w-3 h-3" />
              {alt.repo_forks.toLocaleString()}
            </span>
          )}
          {alt.repo_open_issues != null && (
            <span className="inline-flex items-center gap-1">
              <CircleDot className="w-3 h-3" />
              {alt.repo_open_issues.toLocaleString()}
            </span>
          )}
          {alt.repo_last_push ? <span>{alt.repo_last_push}</span> : null}
        </div>
      )}
      {alt.description && (
        <p className="text-[13px] text-ink-300 leading-relaxed mb-2">{alt.description}</p>
      )}
      {alt.differentiator && (
        <div className="flex items-start gap-1.5 pt-1.5" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowRight className="w-3 h-3 text-accent-400 shrink-0 mt-0.5" />
          <p className="text-[12px] text-ink-400 leading-relaxed">{alt.differentiator}</p>
        </div>
      )}
    </div>
  );
}

export default function Alternatives({ data }: Props) {
  const alternatives = toArray<Alternative>(data.competing_libraries);

  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {alternatives !== null && alternatives.length > 0 ? (
        <div>
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Alternatives ({alternatives.length})
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {alternatives.map((alt, i) => <AlternativeCard key={i} alt={alt} />)}
          </div>
        </div>
      ) : (
        <InfoBlock label="Competing Libraries" value={typeof data.competing_libraries === "string" ? data.competing_libraries : undefined} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Comparison Highlights" value={data.comparison_highlights} />
        <InfoBlock label="Benchmarks" value={data.benchmarks} />
        <InfoBlock label="Feature Gaps" value={data.feature_gaps} />
      </div>
    </div>
  );
}
