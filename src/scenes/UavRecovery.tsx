import { motion, useTransform, type MotionValue } from "motion/react";
import { Panel, Statement, clamp01, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const STATION = { x: 110, y: 400 };
// Flight legs: [progress at which the point is reached, x, y].
const ROUTE: [number, number, number][] = [
  [0.36, 548, 160],
  [0.46, 636, 112],
  [0.58, 480, 214],
  [0.7, 430, 306],
  [0.82, 282, 312],
  [0.95, 142, 384],
];

function position(p: number): { x: number; y: number } {
  if (p <= ROUTE[0][0]) return { x: ROUTE[0][1], y: ROUTE[0][2] };
  for (let i = 1; i < ROUTE.length; i++) {
    const [t1, x1, y1] = ROUTE[i];
    const [t0, x0, y0] = ROUTE[i - 1];
    if (p <= t1) {
      const k = clamp01((p - t0) / (t1 - t0));
      return { x: lerp(x0, x1, k), y: lerp(y0, y1, k) };
    }
  }
  const last = ROUTE[ROUTE.length - 1];
  return { x: last[1], y: last[2] };
}

const range = (p: number) => {
  const at = position(p);
  return Math.hypot(at.x - STATION.x, at.y - STATION.y);
};

function SignalBar({ index, progress }: { index: number; progress: MotionValue<number> }) {
  // Bar lights up once the aircraft is within its distance band.
  const opacity = useTransform(progress, (p) => (range(p) < 620 - index * 110 ? 1 : 0.18));
  return <motion.rect className="f-teal" x={index * 14} y={40 - (index + 1) * 8} width={9} height={(index + 1) * 8} rx={2} style={{ opacity }} />;
}

export function UavRecovery({ progress }: SceneProps) {
  const lost = useFall(progress, 0.36, 0.42);
  const tools = useRamp(progress, 0.38, 0.44);
  const x = useTransform(progress, (p) => position(p).x);
  const y = useTransform(progress, (p) => position(p).y);
  const ring = useTransform(progress, (p) => range(p) / 100);
  const trail = useTransform(progress, (p) => {
    const at = position(p);
    const passed = ROUTE.filter(([t]) => t < p).map(([, px, py]) => `${px} ${py}`);
    return `M${[...passed, `${at.x} ${at.y}`].join("L")}`;
  });

  return (
    <Panel label="A top-down map with a ground station and an aircraft that has lost GPS. A range ring and a signal-strength meter guide it back in short legs: turn when the signal fades, keep going when it grows.">
      <Statement tone="bad" opacity={lost}>
        GPS degraded or gone: nobody knows where the aircraft is
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.44, 0.5, 0.66, 0.7)}>
        radio signal strength and range tell the operator which way is home
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.72, 0.78)}>
        leg by leg, the aircraft is guided back
      </Statement>

      <motion.g style={{ opacity: tools }}>
        <motion.circle className="ln ln--good ln--dash ln--fixed" cx={STATION.x} cy={STATION.y} r={100} style={{ scale: ring }} />
        <motion.path className="ln ln--good" d={trail} />
        <g transform="translate(600 56)">
          <text className="lbl lbl--dim" y={-8}>
            signal strength
          </text>
          {[0, 1, 2, 3, 4].map((i) => (
            <SignalBar key={i} index={i} progress={progress} />
          ))}
        </g>
      </motion.g>

      <motion.g style={{ opacity: lost }}>
        <circle className="ln ln--bad ln--dash" cx={560} cy={160} r={96} />
        <text className="lbl lbl--bad lbl--mid" x={560} y={282}>
          position unknown
        </text>
      </motion.g>

      <motion.text className="lbl lbl--bad" x={520} y={96} style={{ opacity: useWindow(progress, 0.42, 0.45, 0.48, 0.52) }}>
        signal fading: turn
      </motion.text>
      <motion.text className="lbl lbl--good" x={500} y={250} style={{ opacity: useWindow(progress, 0.52, 0.55, 0.62, 0.66) }}>
        signal growing: hold this heading
      </motion.text>

      <g transform={`translate(${STATION.x} ${STATION.y})`}>
        <path className="ln ln--strong" d="M0 0V-34M-14 12L0 0L14 12" />
        <path className="ln ln--good" d="M-12 -40a17 17 0 0 1 24 0M-20 -48a28 28 0 0 1 40 0" />
        <circle className="f-teal" r={5} />
        <text className="lbl lbl--dim lbl--mid" y={34}>
          ground station
        </text>
      </g>

      <motion.g style={{ x, y }}>
        <path className="f-ink" d="M-11 2L0 -7L11 2L0 -1Z" />
        <path className="ln ln--strong" d="M0 -1V8" />
      </motion.g>
      <motion.text className="lbl lbl--good" x={STATION.x + 64} y={STATION.y + 6} style={{ opacity: useRamp(progress, 0.93, 0.97) }}>
        back in range
      </motion.text>
    </Panel>
  );
}
