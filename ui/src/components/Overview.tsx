import FormattedText from "./FormattedText";

interface Props {
  data: Record<string, any>;
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-0.5">
        {label}
      </dt>
      <dd className="text-sm text-ink-200 leading-relaxed">
        <FormattedText text={value} />
      </dd>
    </div>
  );
}

export default function Overview({ data }: Props) {
  return (
    <div className="space-y-4">
      {data.summary && (
        <div className="border-l-2 border-accent-400 pl-3">
          <FormattedText text={data.summary} className="text-ink-300" />
        </div>
      )}

      {data.description && (
        <div className="p-3 rounded-lg glass-subtle">
          <p className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1">
            Description
          </p>
          <FormattedText text={data.description} />
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
        <Field label="Maintainers" value={data.maintainers} />
        <Field label="Stars / Downloads" value={data.stars_downloads} />
        <Field label="Current Version" value={data.current_version} />
        <Field label="Release Cadence" value={data.release_cadence} />
        <Field label="License" value={data.license} />
        <Field label="Language / Runtime" value={data.language_runtime} />
      </dl>

      {data.funding && (
        <div className="pt-1">
          <dt className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1.5">
            Funding & Sponsorship
          </dt>
          <dd className="glass-subtle rounded-lg px-3.5 py-2.5">
            <FormattedText text={data.funding} className="text-ink-300" />
          </dd>
        </div>
      )}
    </div>
  );
}
