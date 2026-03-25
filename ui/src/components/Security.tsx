import { ShieldCheck, ShieldX, ShieldQuestion, AlertTriangle } from "lucide-react";
import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

interface CVE {
  id: string;
  severity: string;
  description: string;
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

function parseCVEs(raw: any): CVE[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } catch {}
  }
  return null;
}

function parsePractices(raw: any): Practice[] | null {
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
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle className={`w-3.5 h-3.5 ${style.text} shrink-0`} />
        <span className="font-mono text-[13px] text-ink-200 font-medium">{cve.id}</span>
        <span className={`ml-auto text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${style.bg} ${style.text} border ${style.border}`}>
          {sev}
        </span>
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
  const cves = parseCVEs(data.known_cves);
  const practices = parsePractices(data.security_practices);

  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {/* CVEs — structured or fallback */}
      {cves !== null ? (
        cves.length > 0 ? (
          <div>
            <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-2">
              Known CVEs ({cves.length})
            </p>
            <div className="space-y-2">
              {cves.map((cve, i) => <CVECard key={i} cve={cve} />)}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Advisories" value={data.advisories} />
        <InfoBlock label="Supply Chain Risks" value={data.supply_chain_risks} />
        <InfoBlock label="Dependency Analysis" value={data.dependency_analysis} />
      </div>

      {/* Security practices — checklist or fallback */}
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
