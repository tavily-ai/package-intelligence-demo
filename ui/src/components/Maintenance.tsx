import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

export default function Maintenance({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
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
