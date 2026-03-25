import FormattedText from "./FormattedText";
import InfoBlock from "./InfoBlock";

interface Props {
  data: Record<string, any>;
}

export default function Security({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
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
