import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, ease, frac, useFall, useRamp, type SceneProps } from "./kit";

const LANE_Y = 150;
// Writes crawl while every one re-parses the schema, then flow once it is cached.
const phase = (p: number) => (p < 0.4 ? 1.2 * p : 0.48 + (p - 0.4) * 3.5);

const BARS = [
  { label: "update command p99", before: 1, after: 0.2, was: "250 ms", now: "50 ms" },
  { label: "validation p99", before: 1, after: 0.1, was: "~9 ms", now: "~0.9 ms" },
  { label: "allocations from validation", before: 0.9, after: 0.35, was: "~90%", now: "30–40%" },
  { label: "GC activity", before: 1, after: 0.65, was: "", now: "−35%" },
];
const BAR = { x: 220, w: 350, h: 12 };

function Write({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const x = useTransform(progress, (p) => 70 + frac(phase(p) + index / 6) * 570);
  return <motion.circle className="f-ink" r={5} cy={LANE_Y} style={{ x }} />;
}

function Junk({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const t = ((index - 6) / 18) * 0.3;
  const opacity = useTransform(progress, [t, t + 0.01, 0.38, 0.46], [0, 1, 1, 0]);
  return <motion.rect className="f-coral" x={452 + (index % 8) * 15} y={214 + Math.floor(index / 8) * 15} width={11} height={11} rx={2} style={{ opacity }} />;
}

function Bar({ bar, index, progress }: { bar: (typeof BARS)[number]; index: number; progress: MotionValue<number> }) {
  const y = 352 + index * 36;
  const scaleX = useTransform(progress, [0.7, 0.9], [bar.before, bar.after], { ease });
  const before = useFall(progress, 0.68, 0.74);
  const after = useRamp(progress, 0.68, 0.74);
  const value = useRamp(progress, 0.84, 0.9);
  return (
    <g transform={`translate(0 ${y})`}>
      <text className="lbl" x={28} y={10}>
        {bar.label}
      </text>
      <rect className="f-dim" x={BAR.x} width={BAR.w * bar.before} height={BAR.h} rx={6} />
      <motion.rect className="f-coral" x={BAR.x} width={BAR.w * bar.before} height={BAR.h} rx={6} style={{ opacity: before }} />
      <g transform={`translate(${BAR.x} 0)`}>
        <motion.rect className="f-teal" width={BAR.w} height={BAR.h} rx={6} style={{ scaleX, originX: 0, opacity: after }} />
      </g>
      <motion.text className="lbl lbl--bad" x={BAR.x + BAR.w + 14} y={10} style={{ opacity: before }}>
        {bar.was}
      </motion.text>
      <motion.text className="lbl lbl--good" x={BAR.x + BAR.w + 14} y={10} style={{ opacity: value }}>
        {bar.now}
      </motion.text>
    </g>
  );
}

/** The user's side of it: one action that touches a thousand widgets, and how long it takes to save. */
function BulkAction({ progress }: SceneProps) {
  const waiting = useFall(progress, 0.6, 0.66);
  const crawl = useTransform(progress, [0, 0.6], [0.08, 0.5]);
  const done = useRamp(progress, 0.68, 0.74);
  const finish = useTransform(progress, [0.66, 0.76], [0, 1], { ease });

  return (
    <g transform="translate(28 208)">
      <path className="ln" d={`M68 0V${LANE_Y - 208}`} />
      <rect className="box" width={136} height={84} rx={8} />
      {Array.from({ length: 50 }, (_, i) => (
        <rect key={i} className="f-ink" x={14 + (i % 10) * 11} y={16 + Math.floor(i / 10) * 11} width={7} height={7} rx={1.5} opacity={0.7} />
      ))}
      <rect className="edge edge--busy ln--dash" x={8} y={10} width={120} height={64} rx={4} />
      <text className="lbl lbl--dim" y={102}>
        one user action · 1,000+ widgets
      </text>

      <g transform="translate(152 26)">
        <rect className="f-dim" width={104} height={8} rx={4} />
        <motion.rect className="f-coral" width={104} height={8} rx={4} style={{ scaleX: crawl, originX: 0, opacity: waiting }} />
        <motion.rect className="f-teal" width={104} height={8} rx={4} style={{ scaleX: finish, originX: 0, opacity: done }} />
        <motion.text className="lbl lbl--bad" y={28} style={{ opacity: waiting }}>
          still saving…
        </motion.text>
        <motion.text className="lbl lbl--good" y={28} style={{ opacity: done }}>
          ✓ saved
        </motion.text>
      </g>
    </g>
  );
}

export function ValidationSpeed({ progress }: SceneProps) {
  const parsing = useFall(progress, 0.36, 0.42);
  const copyY = useTransform(progress, (p) => 62 + frac(phase(p) * 5) * 44);
  const compiledY = useTransform(progress, [0.4, 0.5], [44, 158], { ease });
  const compiled = useRamp(progress, 0.4, 0.44);
  const junkLabel = useTransform(progress, [0.06, 0.1, 0.38, 0.46], [0, 1, 1, 0]);

  return (
    <Panel label="One user action updates more than a thousand widgets, and each write passes through a validator. First the schema is parsed again for every write, discarded copies pile up and the save drags on; then it is compiled once, the save finishes quickly and the cost bars shrink.">
      <Statement tone="bad" opacity={parsing}>
        bulk update of 1,000+ widgets: extremely slow
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        schema compiled once, reused for every write
      </Statement>

      <text className="lbl lbl--dim" x={28} y={LANE_Y - 14}>
        one write per widget
      </text>
      <text className="lbl lbl--dim lbl--end" x={692} y={LANE_Y - 14}>
        saved
      </text>
      <path className="ln ln--dash" d={`M60 ${LANE_Y}H660`} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Write key={i} index={i} progress={progress} />
      ))}

      <BulkAction progress={progress} />

      <rect className="box" x={300} y={110} width={120} height={80} rx={12} />
      <motion.rect className="edge edge--bad" x={300} y={110} width={120} height={80} rx={12} style={{ opacity: parsing }} />
      <motion.rect className="edge edge--good" x={300} y={110} width={120} height={80} rx={12} style={{ opacity: compiled }} />
      <text className="ttl" x={360} y={140} textAnchor="middle">
        validate
      </text>

      <g transform="translate(346 30)">
        <rect className="box" width={28} height={34} rx={4} />
        <path className="ln" d="M6 10H22M6 17H22M6 24H16" />
        <text className="lbl lbl--dim" x={38} y={21}>
          schema file
        </text>
      </g>
      <motion.g style={{ opacity: parsing }}>
        <motion.rect className="f-coral" x={350} width={20} height={24} rx={3} style={{ y: copyY }} />
        <text className="lbl lbl--bad" x={432} y={100}>
          parsed again
        </text>
      </motion.g>
      <motion.g style={{ opacity: compiled, y: compiledY }}>
        <rect className="chip chip--good" x={312} width={96} height={22} rx={11} />
        <text className="chip__text chip__text--good" x={360} y={15} textAnchor="middle">
          compiled once
        </text>
      </motion.g>

      {Array.from({ length: 24 }, (_, i) => (
        <Junk key={i} index={i} progress={progress} />
      ))}
      <motion.text className="lbl lbl--bad" x={452} y={274} style={{ opacity: junkLabel }}>
        discarded copies
      </motion.text>

      <Chip x={692} y={292} anchor="end" text="~10K validations a second per region" tone="plain" opacity={useRamp(progress, 0.88, 0.93)} />

      {BARS.map((bar, i) => (
        <Bar key={bar.label} bar={bar} index={i} progress={progress} />
      ))}
    </Panel>
  );
}
