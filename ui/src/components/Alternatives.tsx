import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

export default function Alternatives({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Competing Libraries" value={data.competing_libraries} />
        <InfoBlock label="Comparison Highlights" value={data.comparison_highlights} />
        <InfoBlock label="Benchmarks" value={data.benchmarks} />
        <InfoBlock label="Feature Gaps" value={data.feature_gaps} />
      </div>
    </div>
  );
}
