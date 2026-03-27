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
      <dd className="min-w-0 break-words text-sm leading-relaxed text-ink-200">
        <FormattedText text={value} />
      </dd>
    </div>
  );
}

function HttpLinkField({ label, href }: { label: string; href?: string }) {
  const trimmed = href?.trim();
  if (!trimmed) return null;
  const isHttp = /^https?:\/\//i.test(trimmed);
  return (
    <div className="sm:col-span-2">
      <dt className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-0.5">
        {label}
      </dt>
      <dd className="min-w-0 break-all text-sm leading-relaxed">
        {isHttp ? (
          <a
            href={trimmed}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-400 hover:underline"
          >
            {trimmed}
          </a>
        ) : (
          <FormattedText text={trimmed} className="text-ink-200" />
        )}
      </dd>
    </div>
  );
}

export default function Overview({ data }: Props) {
  return (
    <div className="min-w-0 space-y-4">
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

      <dl className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        <HttpLinkField label="Repository" href={data.repo_url} />
        <HttpLinkField label="Package registry" href={data.registry_url} />
        <HttpLinkField label="Homepage / docs" href={data.homepage_url} />
        <Field label="Maintainers" value={data.maintainers} />
        <Field label="Stars & registry activity" value={data.stars_downloads} />
        <Field label="Current version" value={data.current_version} />
        <Field label="Release cadence" value={data.release_cadence} />
        <Field label="License" value={data.license} />
        <Field label="Languages" value={data.language_runtime} />
        <Field label="Forks" value={data.repo_forks} />
        <Field label="Open issues" value={data.repo_open_issues} />
        <Field label="Last push" value={data.repo_last_push} />
        <Field label="Topics" value={data.repo_topics} />
      </dl>

      {data.funding && (
        <div className="pt-1">
          <dt className="text-[11px] text-ink-500 uppercase tracking-wider font-medium mb-1.5">
            Funding & sponsorship
          </dt>
          <dd className="glass-subtle rounded-lg px-3.5 py-2.5">
            <FormattedText text={data.funding} className="text-ink-300" />
          </dd>
        </div>
      )}
    </div>
  );
}
