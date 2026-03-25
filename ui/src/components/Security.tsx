import { ShieldCheck, ShieldX, ShieldQuestion, AlertTriangle, ExternalLink } from "lucide-react";
import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

interface CVE {
  id: string;
  published_date: string;
  severity: string;
  description: string;
  url?: string;
  patched_in?: string;
}

interface Practice {
  practice: string;
  status: string;
  detail?: string;
}

const SEVERITY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  critical: { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-400/30" },
  high:     { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-400/30" },
  medium:   { bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-400/30" },
  low:      { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-400/30" },
};

const RISK_STYLES: Record<string, { bg: string; text: string; border: string; label: string }> = {
  low:      { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-400/30", label: "Low Risk" },
  moderate: { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-400/30", label: "Moderate Risk" },
  elevated: { bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-400/30", label: "Elevated Risk" },
  high:     { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-400/30", label: "High Risk" },
  critical: { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-400/30", label: "Critical Risk" },
};

function toArray<T>(raw: any): T[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } catch {}
  }
  return null;
}

function CVECard({ cve }: { cve: CVE }) {
  const sev = (cve.severity || "medium").toLowerCase();
  const style = SEVERITY_STYLES[sev] || SEVERITY_STYLES.medium;
  return (
    <div className={`p-3 rounded-lg border ${style.bg} ${style.border}`}>
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <AlertTriangle className={`w-3.5 h-3.5 ${style.text} shrink-0`} />
        {cve.url ? (
          <a href={cve.url} target="_blank" rel="noopener noreferrer"
            className={`font-mono text-[13px] font-medium hover:underline ${style.text}`}>
            {cve.id}
          </a>
        ) : (
          <span className="font-mono text-[13px] text-ink-200 font-medium">{cve.id}</span>
        )}
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${style.bg} ${style.text} border ${style.border}`}>
          {sev}
        </span>
        {cve.patched_in && cve.patched_in !== "unpatched" && (
          <span className="text-[11px] text-emerald-400 font-mono ml-auto">✓ fixed in {cve.patched_in}</span>
        )}
        {cve.patched_in === "unpatched" && (
          <span className="text-[11px] text-red-400 font-mono ml-auto">⚠ unpatched</span>
        )}
      </div>
      <p className="text-[13px] text-ink-300 leading-relaxed">{cve.description}</p>
    </div>
  );
}

function PracticeRow({ practice }: { practice: Practice }) {
  const isYes = practice.status?.toLowerCase() === "yes";
  const isNo = practice.status?.toLowerCase() === "no";
  const Icon = isYes ? ShieldCheck : isNo ? ShieldX : ShieldQuestion;
  const iconColor = isYes ? "text-emerald-500" : isNo ? "text-red-400" : "text-ink-500";

  return (
    <div className="flex items-start gap-2.5 py-1.5">
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        <span className="text-[13px] text-ink-200 font-medium">{practice.practice}</span>
        {practice.detail && (
          <span className="text-[12px] text-ink-400 ml-1.5">— {practice.detail}</span>
        )}
      </div>
    </div>
  );
}

export default function Security({ data }: Props) {
  const cves = toArray<CVE>(data.known_cves);
  const practices = toArray<Practice>(data.security_practices);
  const riskKey = (data.risk_rating || "").toLowerCase().trim();
  const riskStyle = RISK_STYLES[riskKey];

  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {/* Risk rating badge */}
      {riskStyle && (
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${riskStyle.bg} ${riskStyle.border}`}>
          <AlertTriangle className={`w-4 h-4 ${riskStyle.text}`} />
          <span className={`text-[13px] font-semibold ${riskStyle.text}`}>{riskStyle.label}</span>
        </div>
      )}

      {/* CVEs */}
      {cves !== null ? (
        cves.length > 0 ? (
          <div>
            <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
              Known CVEs ({cves.length})
            </p>
            <div className="space-y-2">
              {cves.sort((a, b) => a.published_date.localeCompare(b.published_date)).map((cve, i) => <CVECard key={i} cve={cve} />)}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-lg glass-subtle flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-[13px] text-emerald-400 font-medium">No known CVEs</span>
          </div>
        )
      ) : (
        <InfoBlock label="Known CVEs" value={data.known_cves} />
      )}

      {/* Dependency info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {data.dependency_count && (
          <div className="p-3 rounded-lg glass-subtle">
            <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1">Dependencies</p>
            <p className="text-[14px] text-ink-200 font-mono font-medium">{data.dependency_count}</p>
          </div>
        )}
        <InfoBlock label="Supply Chain Risks" value={data.supply_chain_risks} />
        <InfoBlock label="Dependency Analysis" value={data.dependency_analysis} />
      </div>

      {/* Security practices checklist */}
      {practices !== null && practices.length > 0 ? (
        <div className="p-3 rounded-lg glass-subtle">
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
            Security Practices
          </p>
          <div className="divide-y divide-white/10">
            {practices.map((p, i) => <PracticeRow key={i} practice={p} />)}
          </div>
        </div>
      ) : (
        <InfoBlock label="Security Practices" value={typeof data.security_practices === "string" ? data.security_practices : undefined} />
      )}
    </div>
  );
}
