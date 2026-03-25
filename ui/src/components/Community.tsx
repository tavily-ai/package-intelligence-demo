import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

export default function Community({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <InfoBlock label="Developer Sentiment" value={data.sentiment} />
        <InfoBlock label="Migration Stories" value={data.migration_stories} />
        <InfoBlock label="Common Complaints" value={data.common_complaints} />
        <InfoBlock label="Notable Users" value={data.notable_users} />
      </div>
    </div>
  );
}
