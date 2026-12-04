import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, clamp01, ease, useFall, useRamp, type SceneProps } from "./kit";

type Domain = { name: string; tone: string; mine: boolean };
const DOMAINS: Domain[] = [
  { name: "snapshots", tone: "f-violet", mine: true },
  { name: "files", tone: "f-ink", mine: true },
  { name: "version history", tone: "f-sky", mine: true },
  { name: "other domains", tone: "f-dim", mine: false },
];
const PHASES = ["export", "replicate", "import", "switch over"];
const TRACK = { x: 176, w: 380, h: 26 };
const laneY = (i: number) => 150 + i * 50;
const VH = 2;

// Before: each domain takes its own turn. After: every domain runs through the phases together.
// Domains differ in size, so each takes a different time, both in its own turn and in the shared run.
const TURN = [0.06, 0.11, 0.05, 0.1]; // before: how long each domain's turn lasts
const turnStart = (i: number) => TURN.slice(0, i).reduce((sum, t) => sum + t, -0.02);
// After: [scroll progress, share of the track covered]. Every domain moves at its own pace through
// export, replicate and import, then waits; the switch-over at the end happens for all of them at once.
const PACE: [number[], number[]][] = [
  [[0.46, 0.51, 0.58, 0.65, 0.74, 0.82], [0, 0.25, 0.5, 0.75, 0.75, 1]],
  [[0.46, 0.53, 0.66, 0.71, 0.74, 0.82], [0, 0.25, 0.5, 0.75, 0.75, 1]],
  [[0.46, 0.49, 0.54, 0.58, 0.74, 0.82], [0, 0.25, 0.5, 0.75, 0.75, 1]],
  [[0.46, 0.56, 0.63, 0.72, 0.74, 0.82], [0, 0.25, 0.5, 0.75, 0.75, 1]],
];

function Lane({ domain, index, progress }: { domain: Domain; index: number; progress: MotionValue<number> }) {
  const y = laneY(index);
  const inTurn = useTransform(progress, (p) => clamp01((p - turnStart(index)) / TURN[index]));
  const together = useTransform(progress, PACE[index][0], PACE[index][1]);
  const waiting = useTransform(progress, [PACE[index][0][3], PACE[index][0][3] + 0.015, 0.73, 0.75], [0, 1, 1, 0]);
  const oldOpacity = useTransform(progress, [0.36, 0.42], [0.55, 0]);
  const newOpacity = useTransform(progress, [0.44, 0.46], [0, 0.6]);
  const arrived = useTransform(progress, (p) => {
    if (p < 0.44) return clamp01((p - turnStart(index) - TURN[index]) / 0.015) * (1 - clamp01((p - 0.36) / 0.05));
    return clamp01((p - 0.82) / 0.03);
  });

  return (
    <g>
      <circle className={domain.mine ? "f-teal" : "f-dim"} cx={41} cy={y} r={4} />
      <text className={`lbl${domain.mine ? "" : " lbl--dim"}`} x={54} y={y + 4}>
        {domain.name}
      </text>
      <rect className="box" x={TRACK.x} y={y - TRACK.h / 2} width={TRACK.w} height={TRACK.h} rx={6} />
      <g transform={`translate(${TRACK.x} ${y - TRACK.h / 2})`}>
        <motion.rect className="f-coral" width={TRACK.w} height={TRACK.h} rx={6} style={{ scaleX: inTurn, originX: 0, opacity: oldOpacity }} />
        <motion.rect className="f-teal" width={TRACK.w} height={TRACK.h} rx={6} style={{ scaleX: together, originX: 0, opacity: newOpacity }} />
      </g>
      <path className="ln" d={[1, 2, 3].map((k) => `M${TRACK.x + (k * TRACK.w) / 4} ${y - TRACK.h / 2}V${y + TRACK.h / 2}`).join("")} />
      <motion.text className="lbl lbl--dim" x={TRACK.x + TRACK.w + 12} y={y + 4} style={{ opacity: waiting }}>
        ready, waiting
      </motion.text>
      <motion.g style={{ opacity: arrived }}>
        <rect className={domain.tone} x={584} y={y - 10} width={48} height={20} rx={4} />
        <text className="lbl lbl--good" x={642} y={y + 4}>
          ✓
        </text>
      </motion.g>
    </g>
  );
}

export function Migration({ progress }: SceneProps) {
  const sequential = useFall(progress, 0.36, 0.42);
  const pinX = useTransform(progress, [0.74, 0.96], [36, 574]);
  const lanesBottom = laneY(DOMAINS.length - 1) + TRACK.h / 2;

  return (
    <Panel label="Four data domains move from one region to another. First they go one after another with hand-offs in between; then a single automated workflow takes all of them through export, replicate, import and switch-over at the same time.">
      <Statement tone="bad" opacity={sequential}>
        domains moved one after another, with manual hand-offs in between
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        one automated workflow: all domains move at the same time
      </Statement>

      <text className="ttl" x={36} y={96}>
        Region A
      </text>
      <text className="ttl" x={684} y={96} textAnchor="end">
        Region B
      </text>
      {PHASES.map((phase, i) => (
        <text key={phase} className="lbl lbl--dim lbl--mid" x={TRACK.x + ((i + 0.5) * TRACK.w) / 4} y={120}>
          {phase}
        </text>
      ))}

      <motion.g style={{ opacity: sequential }}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path className="ln ln--bad ln--dash" d={`M${TRACK.x + TRACK.w} ${laneY(i) + TRACK.h / 2}V${laneY(i) + 25}H${TRACK.x}V${laneY(i + 1) - TRACK.h / 2}`} />
            <text className="lbl lbl--bad" x={TRACK.x + TRACK.w + 12} y={laneY(i) + 29}>
              hand-off
            </text>
          </g>
        ))}
      </motion.g>

      {DOMAINS.map((domain, i) => (
        <Lane key={domain.name} domain={domain} index={i} progress={progress} />
      ))}

      <motion.g style={{ opacity: useRamp(progress, 0.6, 0.66) }}>
        <rect className="edge edge--good" x={TRACK.x - 4} y={laneY(VH) - TRACK.h / 2 - 4} width={TRACK.w + 8} height={TRACK.h + 8} rx={9} />
        <text className="lbl lbl--good lbl--end" x={692} y={lanesBottom + 82}>
          version history onboarded as its own migration domain
        </text>
      </motion.g>

      <motion.g style={{ x: pinX }}>
        <g transform={`translate(0 ${lanesBottom + 22})`}>
          <rect className="chip chip--plain" width={110} height={24} rx={12} />
          <circle className="f-teal" cx={14} cy={12} r={4} />
          <text className="chip__text chip__text--plain" x={26} y={16}>
            organisation
          </text>
        </g>
      </motion.g>
      <Chip x={TRACK.x + TRACK.w / 2} y={lanesBottom + 22} anchor="middle" text="stop switch" tone="plain" opacity={useRamp(progress, 0.48, 0.53)} />

      <circle className="f-teal" cx={41} cy={lanesBottom + 78} r={4} />
      <text className="lbl lbl--dim" x={54} y={lanesBottom + 82}>
        my domains
      </text>

      <motion.text className="lbl lbl--dim" x={36} y={lanesBottom + 104} style={{ opacity: useRamp(progress, 0.5, 0.56) }}>
        each domain moves at its own pace; all of them switch over together
      </motion.text>

      <Chip x={28} y={446} text="customer migrations of up to 170K boards" opacity={useRamp(progress, 0.86, 0.9)} />
      <Chip x={692} y={446} anchor="end" text="~18M media files in one migration" opacity={useRamp(progress, 0.9, 0.94)} />
    </Panel>
  );
}
