import { useEffect, type ComponentType } from "react";
import { useMotionValue, type MotionValue } from "motion/react";
import { About } from "./components/About";
import { CareerPath } from "./components/CareerPath";
import { ChapterIntro } from "./components/ChapterIntro";
import { ScrollScene } from "./components/ScrollScene";
import { SceneCaption } from "./components/SceneCaption";
import { TimelineRail } from "./components/TimelineRail";
import { contact } from "./content/about";
import { employers, siteOrder } from "./content/career";
import { also, employerOf, projects, type Project } from "./content/projects";
import { BackupRestore } from "./scenes/BackupRestore";
import { EncryptionKeys } from "./scenes/EncryptionKeys";
import { JsonContract } from "./scenes/JsonContract";
import { KonturPlatform } from "./scenes/KonturPlatform";
import { KonturRetail } from "./scenes/KonturRetail";
import { KonturScheduler } from "./scenes/KonturScheduler";
import { Migration } from "./scenes/Migration";
import { OzonCodegen } from "./scenes/OzonCodegen";
import { OzonPartition } from "./scenes/OzonPartition";
import { OzonProcedures } from "./scenes/OzonProcedures";
import { Positioning } from "./scenes/Positioning";
import { Resources } from "./scenes/Resources";
import { Snapshots } from "./scenes/Snapshots";
import { UavDiscovery } from "./scenes/UavDiscovery";
import { UavGround } from "./scenes/UavGround";
import { UavRecovery } from "./scenes/UavRecovery";
import { ValidationSpeed } from "./scenes/ValidationSpeed";
import { VeeamTools } from "./scenes/VeeamTools";

const scenes: Record<string, ComponentType<{ progress: MotionValue<number> }>> = {
  json: JsonContract,
  positioning: Positioning,
  validation: ValidationSpeed,
  backup: BackupRestore,
  snapshots: Snapshots,
  keys: EncryptionKeys,
  migration: Migration,
  resources: Resources,
  "ozon-procedures": OzonProcedures,
  "ozon-codegen": OzonCodegen,
  "ozon-partition": OzonPartition,
  "kontur-retail": KonturRetail,
  "kontur-platform": KonturPlatform,
  "kontur-scheduler": KonturScheduler,
  "veeam-tools": VeeamTools,
  "uav-ground": UavGround,
  "uav-recovery": UavRecovery,
  "uav-discovery": UavDiscovery,
};

function SceneBlock({ project, frozen }: { project: Project; frozen?: number }) {
  const Art = scenes[project.id];
  if (!Art) return null;
  return (
    <ScrollScene id={project.id} lengthVh={project.length} frozen={frozen}>
      {(progress) => (
        <>
          <SceneCaption project={project} progress={progress} />
          <div className="scene__art">
            <Art progress={progress} />
          </div>
        </>
      )}
    </ScrollScene>
  );
}

/** `?scene=<id>&p=<0..1>` renders one scene as a still frame (storyboards, screenshots). */
function stillFrame(): { project: Project; p: number } | null {
  const params = new URLSearchParams(window.location.search);
  const project = projects.find((x) => x.id === params.get("scene"));
  if (!project) return null;
  const p = Number(params.get("p") ?? "0");
  return { project, p: Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0 };
}

function Still({ id, p }: { id: string; p: number }) {
  const progress = useMotionValue(p);
  const Art = scenes[id];
  return Art ? <Art progress={progress} /> : null;
}

/** `?sheet=<id,id>&p=<a,b,c>` lays out still frames of the artwork side by side (storyboard). */
function Sheet({ ids, points }: { ids: string[]; points: number[] }) {
  return (
    <div className="sheet" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}>
      {ids.flatMap((id) => points.map((p) => <Still key={`${id}-${p}`} id={id} p={p} />))}
    </div>
  );
}

export function App() {
  // Honour links like /#job-kontur on first load: the target only exists after the first render.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  const params = new URLSearchParams(window.location.search);
  const sheet = params.get("sheet");
  if (sheet) {
    const ids = sheet === "all" ? projects.map((x) => x.id) : sheet.split(",");
    const points = (params.get("p") ?? "0.15,0.55,0.97").split(",").map(Number);
    return <Sheet ids={ids} points={points} />;
  }
  if (params.get("section") === "career") return <CareerPath />;
  if (params.get("section") === "about") return <About />;
  const introOf = employers.find((e) => e.id === params.get("intro"));
  if (introOf) return <ChapterIntro employer={introOf} />;
  const still = stillFrame();
  if (still) return <SceneBlock project={still.project} frozen={still.p} />;

  return (
    <>
      <TimelineRail />
      <header className="hero">
        <p className="hero__kicker">Senior Backend Engineer · Berlin</p>
        <h1>Artur Shaikhutdinov</h1>
        <p className="hero__lead">
          Twelve years of backend engineering across five companies: distributed systems, large-scale storage, event-driven architectures. Each company is a chapter below, latest first.
        </p>
        <CareerPath />
        <p className="hero__hint" aria-hidden="true">
          scroll, or pick a company <span>↓</span>
        </p>
      </header>
      <div className="reading-stop">
        <About />
      </div>
      <main>
        {siteOrder.map((id) => {
          const employer = employers.find((e) => e.id === id);
          if (!employer) return null;
          return (
            <section key={id} className="job">
              <div id={`job-${id}`} data-job={id} className="reading-stop">
                <ChapterIntro employer={employer} />
              </div>
              {projects
                .filter((project) => employerOf(project.id) === id)
                .map((project) => (
                  <SceneBlock key={project.id} project={project} />
                ))}
              {also[id] && (
                <div className="also">
                  <h3>Also at {employer.name}</h3>
                  <ul>
                    {also[id].map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </main>
      <footer className="outro">
        <p>
          Artur Shaikhutdinov · 2014 – 2026 · <a href={`mailto:${contact.email}`}>{contact.email}</a> ·{" "}
          <a href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </p>
      </footer>
    </>
  );
}
