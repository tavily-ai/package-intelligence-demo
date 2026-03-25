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

export default function Maintenance({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <p className="text-sm text-ink-300 leading-relaxed border-l-2 border-accent-400 pl-3">
          {data.summary}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Commit Activity" value={data.commit_activity} />
        <InfoBlock label="Issue Response Time" value={data.issue_response_time} />
        <InfoBlock label="Open / Closed Ratio" value={data.open_closed_ratio} />
        <InfoBlock label="Bus Factor" value={data.bus_factor} />
        <InfoBlock label="Deprecation Signals" value={data.deprecation_signals} />
      </div>
    </div>
  );
}
