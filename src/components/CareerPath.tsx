import { duration, employers, teams } from "../content/career";

// Bars draw themselves with a plain CSS animation, so the first screen never waits on script timing.
const grow = (delay: number) => ({ animationDelay: `${delay}s` });

/** Where the work on this site sits in the whole career: one employer out of five. */
export function CareerPath() {
  return (
    <section className="career" aria-label="Career path">
      <div className="career__track" aria-hidden="true">
        {employers.map((employer, i) => (
          <div key={employer.id} className={`career__seg${employer.featured ? " is-featured" : ""}`} style={{ flexGrow: employer.months }}>
            <p className="career__here">{employer.featured ? "latest" : " "}</p>
            <div className="career__bar" style={grow(i * 0.18)} />
            <p className="career__year">{employer.startYear ?? " "}</p>
          </div>
        ))}
      </div>

      <ol className="career__cards">
        {employers.map((employer) => (
          <li key={employer.id} className={`career__card${employer.featured ? " is-featured" : ""}`}>
            <p className="career__period">
              {employer.period} · {duration(employer.months)}
            </p>
            <h3>
              <a href={`#job-${employer.id}`}>{employer.name}</a>
            </h3>
            <p className="career__role">
              {employer.role} · {employer.location}
            </p>
            <p className="career__summary">{employer.summary}</p>
            <p className="career__tech">{employer.tech.join(" · ")}</p>

            {employer.featured && (
              <>
                <div className="career__teams" aria-hidden="true">
                  {teams.map((team, t) => (
                    <span key={team.name} className={`career__team career__team--${team.tone}`} style={{ flexGrow: team.months, ...grow(1 + t * 0.12) }} />
                  ))}
                </div>
                <ul className="career__legend">
                  {teams.map((team) => (
                    <li key={team.name}>
                      <i className={`career__dot career__team--${team.tone}`} />
                      {team.name}
                      <span>{team.period}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
