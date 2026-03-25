import { ThumbsUp, ThumbsDown, Scale, Building2, AlertCircle, ExternalLink } from "lucide-react";
import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

interface Complaint {
  complaint: string;
  source_url?: string;
}

interface NotableUser {
  name: string;
  url?: string;
}

function toArray<T>(raw: any): T[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } catch {}
  }
  return null;
}

const SENTIMENT_CONFIG: Record<string, { icon: React.ElementType; bg: string; text: string; border: string; label: string }> = {
  positive: { icon: ThumbsUp, bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-400/30", label: "Positive" },
  mixed:    { icon: Scale, bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-400/30", label: "Mixed" },
  negative: { icon: ThumbsDown, bg: "bg-red-500/15", text: "text-red-400", border: "border-red-400/30", label: "Negative" },
};

function SentimentBadge({ rating }: { rating: string }) {
  const key = (rating || "").toLowerCase().trim();
  const config = SENTIMENT_CONFIG[key];
  if (!config) return null;
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${config.bg} ${config.border}`}>
      <Icon className={`w-4 h-4 ${config.text}`} />
      <span className={`text-[13px] font-semibold ${config.text}`}>{config.label}</span>
    </div>
  );
}

export default function Community({ data }: Props) {
  const complaints = toArray<Complaint>(data.common_complaints);
  const users = toArray<NotableUser>(data.notable_users);
  const sentimentRating = data.sentiment_rating;

  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {/* Sentiment rating badge */}
      {sentimentRating && <SentimentBadge rating={sentimentRating} />}

      {/* Sentiment detail */}
      <InfoBlock label="Developer Sentiment" value={data.sentiment} />

      {/* Migration stories */}
      <InfoBlock label="Migration Stories" value={data.migration_stories} />

      {/* Common complaints */}
      {complaints !== null && complaints.length > 0 ? (
        <div className="p-3 rounded-lg glass-subtle">
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Common Complaints ({complaints.length})
          </p>
          <div className="space-y-1.5">
            {complaints.map((c, i) => (
              <div key={i} className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
                <span className="text-[13px] text-ink-300 leading-relaxed flex-1">
                  {typeof c === "string" ? c : c.complaint}
                </span>
                {typeof c === "object" && c.source_url && (
                  <a href={c.source_url} target="_blank" rel="noopener noreferrer"
                    className="text-ink-500 hover:text-accent-400 transition-colors shrink-0">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <InfoBlock label="Common Complaints" value={typeof data.common_complaints === "string" ? data.common_complaints : undefined} />
      )}

      {/* Notable users */}
      {users !== null && users.length > 0 ? (
        <div className="p-3 rounded-lg glass-subtle">
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Notable Users ({users.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {users.map((u, i) => {
              const name = typeof u === "string" ? u : u.name;
              const url = typeof u === "object" ? u.url : undefined;
              const content = (
                <>
                  <Building2 className="w-3 h-3 text-ink-500 shrink-0" />
                  {name}
                  {url && <ExternalLink className="w-2.5 h-2.5 text-ink-600 shrink-0" />}
                </>
              );
              const cls = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/[0.08] text-[12px] text-ink-300 font-medium";
              return url ? (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                  className={`${cls} hover:text-accent-400 hover:border-accent-400/30 transition-colors`}>
                  {content}
                </a>
              ) : (
                <span key={i} className={cls}>{content}</span>
              );
            })}
          </div>
        </div>
      ) : (
        <InfoBlock label="Notable Users" value={typeof data.notable_users === "string" ? data.notable_users : undefined} />
      )}
    </div>
  );
}
