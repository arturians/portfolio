import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, clamp01, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

type App = { id: string; name: string; x: number; y: number };
const BOX = { w: 132, h: 44 };
const APPS: App[] = [
  { id: "a", name: "flight display", x: 150, y: 190 },
  { id: "b", name: "pre-flight checks", x: 570, y: 190 },
  { id: "c", name: "antenna control", x: 360, y: 300 },
];
// A further instance of an application that starts later, on another machine.
const NEWCOMER: App = { id: "d", name: "flight display #2", x: 566, y: 396 };

/** Expanding ring of a broadcast: grows over `from..to` and fades as it spreads. */
function Ring({ at, from, to, delay, progress }: { at: App; from: number; to: number; delay: number; progress: MotionValue<number> }) {
  const spread = (p: number) => clamp01((p - from - delay) / (to - from - 0.04));
  const scale = useTransform(progress, (p) => 0.2 + spread(p) * 4.4);
  const opacity = useTransform(progress, (p) => {
    const t = spread(p);
    return t <= 0 || t >= 1 ? 0 : 1 - t;
  });
  return <motion.circle className="ln ln--good ln--fixed" cx={at.x} cy={at.y} r={100} style={{ scale, opacity }} />;
}

/** A direct answer travelling from one application back to the one that asked. */
function Reply({ from, to, start, end, progress }: { from: App; to: App; start: number; end: number; progress: MotionValue<number> }) {
  const t = (p: number) => clamp01((p - start) / (end - start));
  const x = useTransform(progress, (p) => lerp(from.x, to.x, t(p)));
  const y = useTransform(progress, (p) => lerp(from.y, to.y, t(p)));
  const opacity = useTransform(progress, (p): number => (p > start && p < end ? 1 : 0));
  return <motion.circle className="f-sky" r={5} style={{ x, y, opacity }} />;
}

function Link({ a, b, from, progress }: { a: App; b: App; from: number; progress: MotionValue<number> }) {
  const drawn = useRamp(progress, from, from + 0.06);
  return <motion.path className="ln ln--good" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} style={{ pathLength: drawn, opacity: drawn }} />;
}

function Node({ app, opacity, fresh }: { app: App; opacity?: MotionValue<number>; fresh?: boolean }) {
  return (
    <motion.g style={{ opacity }}>
      <g transform={`translate(${app.x - BOX.w / 2} ${app.y - BOX.h / 2})`}>
        <rect className="box" width={BOX.w} height={BOX.h} rx={8} />
        {fresh && <rect className="edge edge--good" width={BOX.w} height={BOX.h} rx={8} />}
        <text className="lbl lbl--mid" x={BOX.w / 2} y={27}>
          {app.name}
        </text>
      </g>
    </motion.g>
  );
}

export function UavDiscovery({ progress }: SceneProps) {
  const [a, b, c] = APPS;
  const apart = useFall(progress, 0.34, 0.38);
  const joined = useRamp(progress, 0.68, 0.71);

  return (
    <Panel label="Several ground-control applications on one local network. One sends a broadcast, the others hear it and answer directly, and connections form. A further instance that starts later joins the same way.">
      <Statement tone="bad" opacity={apart}>
        several applications on one network, and none of them knows where the others are
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.36, 0.4, 0.66, 0.7)}>
        one broadcast reaches everyone; each application answers directly
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.72, 0.78)}>
        another instance starts later and joins the same way
      </Statement>

      <defs>
        <clipPath id="uav-network">
          <rect x={36} y={96} width={648} height={372} rx={16} />
        </clipPath>
      </defs>
      <rect className="ln ln--dash" x={36} y={96} width={648} height={372} rx={16} />
      <text className="lbl lbl--dim" x={52} y={120}>
        local network
      </text>

      <Link a={a} b={b} from={0.6} progress={progress} />
      <Link a={a} b={c} from={0.6} progress={progress} />
      <Link a={b} b={c} from={0.62} progress={progress} />
      {APPS.map((app, i) => (
        <Link key={app.id} a={NEWCOMER} b={app} from={0.92 + i * 0.012} progress={progress} />
      ))}

      <g clipPath="url(#uav-network)">
        {[0, 0.03, 0.06].map((delay) => (
          <Ring key={delay} at={a} from={0.36} to={0.5} delay={delay} progress={progress} />
        ))}
        {[0, 0.03, 0.06].map((delay) => (
          <Ring key={delay} at={NEWCOMER} from={0.71} to={0.82} delay={delay} progress={progress} />
        ))}
      </g>

      <Reply from={b} to={a} start={0.47} end={0.61} progress={progress} />
      <Reply from={c} to={a} start={0.47} end={0.61} progress={progress} />
      {APPS.map((app) => (
        <Reply key={app.id} from={app} to={NEWCOMER} start={0.8} end={0.93} progress={progress} />
      ))}

      {APPS.map((app) => (
        <Node key={app.id} app={app} />
      ))}
      <Node app={NEWCOMER} opacity={joined} fresh />

      <motion.g style={{ opacity: apart }}>
        {APPS.map((app) => (
          <text key={app.id} className="lbl lbl--bad lbl--mid" x={app.x} y={app.y + BOX.h / 2 + 18}>
            where are the others?
          </text>
        ))}
      </motion.g>
      <motion.text className="lbl lbl--good" x={a.x - BOX.w / 2} y={a.y - BOX.h / 2 - 12} style={{ opacity: useWindow(progress, 0.36, 0.39, 0.47, 0.5) }}>
        broadcast: "who is here?"
      </motion.text>
      <motion.text className="lbl lbl--mid" x={(a.x + b.x) / 2} y={a.y - 12} style={{ opacity: useWindow(progress, 0.48, 0.5, 0.6, 0.63) }}>
        reply: "here, and this is what I am"
      </motion.text>
      <motion.text className="lbl lbl--good lbl--end" x={NEWCOMER.x + BOX.w / 2} y={NEWCOMER.y + BOX.h / 2 + 18} style={{ opacity: useWindow(progress, 0.71, 0.74, 0.8, 0.83) }}>
        broadcast: "who is here?"
      </motion.text>

      <g transform="translate(52 420)">
        <circle className="ln ln--good" cx={6} cy={0} r={6} />
        <text className="lbl" x={20} y={4}>
          broadcast, heard by all
        </text>
        <circle className="f-sky" cx={6} cy={20} r={5} />
        <text className="lbl" x={20} y={24}>
          direct reply
        </text>
      </g>
      <Chip x={52} y={352} text="found and connected, no manual wiring" opacity={useRamp(progress, 0.94, 0.98)} />
    </Panel>
  );
}
