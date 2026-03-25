import { Check, X, HelpCircle } from "lucide-react";
import FormattedText from "./FormattedText";

interface Props {
  data: Record<string, any>;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  permissive:       { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-400/30" },
  "weak-copyleft":  { bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-400/30" },
  "strong-copyleft": { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-400/30" },
  "source-available": { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-400/30" },
  "dual-license":   { bg: "bg-blue-500/15", text: "text-blue-400", border: "border-blue-400/30" },
  proprietary:      { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-400/30" },
};

function YesNoUnknown({ value }: { value?: string }) {
  if (!value) return null;
  const v = value.toLowerCase().trim();
  if (v === "yes") return <span className="inline-flex items-center gap-1 text-emerald-400 text-[13px] font-medium"><Check className="w-3.5 h-3.5" />Yes</span>;
  if (v === "no") return <span className="inline-flex items-center gap-1 text-red-400 text-[13px] font-medium"><X className="w-3.5 h-3.5" />No</span>;
  return <span className="inline-flex items-center gap-1 text-ink-500 text-[13px] font-medium"><HelpCircle className="w-3.5 h-3.5" />Unknown</span>;
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="p-3 rounded-lg glass-subtle">
      <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1.5">{label}</p>
      <FormattedText text={value} />
    </div>
  );
}

export default function Licensing({ data }: Props) {
  const category = (data.license_category || "").toLowerCase().trim();
  const catStyle = CATEGORY_STYLES[category] || CATEGORY_STYLES.permissive;

  return (
    <div className="min-w-0 space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {/* License badge */}
      <div className="flex items-center gap-3 flex-wrap">
        {data.license_type && (
          <span className="font-mono text-[14px] text-ink-100 font-semibold px-3 py-1.5 rounded-lg glass-subtle">
            {data.license_type}
          </span>
        )}
        {data.license_category && (
          <span className={`text-[12px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}>
            {data.license_category}
          </span>
        )}
      </div>

      {/* Quick checks */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {data.sbom_available && (
          <div className="p-3 rounded-lg glass-subtle">
            <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1">SBOM Available</p>
            <YesNoUnknown value={data.sbom_available} />
          </div>
        )}
        {data.cla_required && (
          <div className="p-3 rounded-lg glass-subtle">
            <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1">CLA Required</p>
            <YesNoUnknown value={data.cla_required} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Field label="Commercial Use" value={data.commercial_use} />
        <Field label="License History" value={data.license_history} />
        <Field label="Enterprise Support" value={data.enterprise_support} />
        <Field label="Compliance Concerns" value={data.compliance_concerns} />
      </div>
    </div>
  );
}
