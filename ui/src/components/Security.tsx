interface Props {
  data: Record<string, any>;
}

function InfoBlock({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="p-3 rounded-lg glass-subtle">
      <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1">
        {label}
      </p>
      <p className="text-sm text-ink-200 leading-relaxed">{value}</p>
    </div>
  );
}

export default function Security({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <p className="text-sm text-ink-300 leading-relaxed border-l-2 border-accent-400 pl-3">
          {data.summary}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Known CVEs" value={data.known_cves} />
        <InfoBlock label="Advisories" value={data.advisories} />
        <InfoBlock label="Supply Chain Risks" value={data.supply_chain_risks} />
        <InfoBlock label="Dependency Analysis" value={data.dependency_analysis} />
        <InfoBlock label="Security Practices" value={data.security_practices} />
      </div>
    </div>
  );
}
