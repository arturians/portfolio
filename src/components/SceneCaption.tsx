import { motion, useTransform, type MotionValue } from "motion/react";
import type { Beat, Project } from "../content/projects";

const FADE = 0.035;

function BeatText({ beat, index, count, progress }: { beat: Beat; index: number; count: number; progress: MotionValue<number> }) {
  const start = index / count;
  const end = (index + 1) / count;
  const first = index === 0;
  const last = index === count - 1;
  // Outgoing text is fully gone before the next one starts to appear.
  const input = first ? [end - FADE, end] : last ? [start, start + FADE] : [start, start + FADE, end - FADE, end];
  const output = first ? [1, 0] : last ? [0, 1] : [0, 1, 1, 0];
  const opacity = useTransform(progress, input, output);
  const y = useTransform(opacity, [0, 1], [10, 0]);

  return (
    <motion.div className="beat" style={{ opacity, y }}>
      <span className="beat__label">{beat.label}</span>
      <p className="beat__text">{beat.text}</p>
    </motion.div>
  );
}

function BeatTick({ index, count, progress }: { index: number; count: number; progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [index / count, (index + 1) / count], [0, 1]);
  return (
    <span className="tick">
      <motion.span className="tick__fill" style={{ scaleX }} />
    </span>
  );
}

export function SceneCaption({ project, progress }: { project: Project; progress: MotionValue<number> }) {
  const count = project.beats.length;
  return (
    <div className="caption">
      <span className="caption__period">{project.period}</span>
      <h2 className="caption__title">{project.title}</h2>
      <div className="ticks" aria-hidden="true">
        {project.beats.map((_, i) => (
          <BeatTick key={i} index={i} count={count} progress={progress} />
        ))}
      </div>
      <div className="beats">
        {project.beats.map((beat, i) => (
          <BeatText key={beat.label} beat={beat} index={i} count={count} progress={progress} />
        ))}
      </div>
      <ul className="chips">
        {project.tech.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
