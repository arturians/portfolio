import { contact, education, languages, toolbox } from "../content/about";

/** Closing section: the person behind the work, and how to reach them. */
export function About() {
  return (
    <section className="about" aria-label="About and contact">
      <p className="about__kicker">About</p>

      <div className="about__grid">
        <div>
          <h3>Toolbox</h3>
          <dl className="about__toolbox">
            {toolbox.map((group) => (
              <div key={group.label}>
                <dt>{group.label}</dt>
                <dd>{group.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3>Education</h3>
          <p className="about__strong">{education.school}</p>
          <ul className="about__list">
            {education.degrees.map((degree) => (
              <li key={degree}>{degree}</li>
            ))}
          </ul>
          <h3>Languages</h3>
          <ul className="about__list">
            {languages.map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Contact</h3>
          <p className="about__strong">{contact.location}</p>
          <p className="about__note">{contact.availability}</p>
          <p className="about__links">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
