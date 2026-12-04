import { useEffect, useState } from "react";
import { employers, siteOrder } from "../content/career";
import { chapters, employerOf, projects } from "../content/projects";

/** Fixed side rail: the employer on screen, its chapters and scenes, and links to every employer. */
export function TimelineRail() {
  const [scene, setScene] = useState<string | null>(null);
  const [job, setJob] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  // The first screen is the whole career; the rail joins once the first chapter begins.
  useEffect(() => {
    const update = () => {
      const first = document.querySelector<HTMLElement>("[data-job]");
      setShown(first ? first.getBoundingClientRect().top < window.innerHeight * 0.5 : false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-scene], [data-job]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const { scene: sceneId, job: jobId } = (entry.target as HTMLElement).dataset;
          if (sceneId) {
            setScene(sceneId);
            setJob(employerOf(sceneId) ?? null);
          } else if (jobId) {
            setScene(null);
            setJob(jobId);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  const employer = employers.find((e) => e.id === job);
  const activeChapter = projects.find((p) => p.id === scene)?.chapter;

  return (
    <nav className={`rail${shown ? "" : " is-hidden"}`} aria-label="Timeline" aria-hidden={!shown}>
      {employer && (
        <p className="rail__employer">
          {employer.name}
          <span>{employer.period}</span>
        </p>
      )}
      {chapters
        .filter((chapter) => chapter.employer === job)
        .map((chapter) => (
          <div key={chapter.id} className={`rail__chapter${chapter.id === activeChapter ? " is-active" : ""}`}>
            {chapter.period && <span className="rail__period">{chapter.period}</span>}
            <span className="rail__name">{chapter.name}</span>
            <ul>
              {projects
                .filter((p) => p.chapter === chapter.id)
                .map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`} className={p.id === scene ? "is-active" : undefined} aria-label={p.title} />
                  </li>
                ))}
            </ul>
          </div>
        ))}

      <ul className="rail__jobs">
        {siteOrder.map((id) => (
          <li key={id}>
            <a href={`#job-${id}`} className={id === job ? "is-active" : undefined}>
              {employers.find((e) => e.id === id)?.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
