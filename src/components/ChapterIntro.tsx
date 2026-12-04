import { duration, siteOrder, type Employer } from "../content/career";

/** Heading screen that opens one employer's chapter. */
export function ChapterIntro({ employer }: { employer: Employer }) {
  const index = siteOrder.indexOf(employer.id) + 1;
  return (
    <header id={`job-${employer.id}`} data-job={employer.id} className="job-intro">
      <p className="job-intro__meta">
        {String(index).padStart(2, "0")} / {String(siteOrder.length).padStart(2, "0")} · {employer.period} · {duration(employer.months)}
      </p>
      <h2>{employer.name}</h2>
      <p className="job-intro__role">
        {employer.role} · {employer.location}
      </p>
      <p className="job-intro__summary">{employer.summary}</p>
      <p className="job-intro__tech">
        {employer.tech.join(" · ")}
        {employer.url && (
          <a href={employer.url} target="_blank" rel="noreferrer">
            company site ↗
          </a>
        )}
      </p>
    </header>
  );
}
