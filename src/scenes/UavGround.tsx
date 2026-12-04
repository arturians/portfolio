import type { PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, useFall, useRamp, type SceneProps } from "./kit";

const PANELS = [
  { x: 36, title: "primary flight display", ask: "what is the aircraft doing?" },
  { x: 260, title: "pre-flight checks", ask: "is it safe to take off?" },
  { x: 484, title: "tracking antenna", ask: "where to point the antenna?" },
];
const P = { y: 96, w: 200, h: 230 };
const CHECKS = ["airspeed sensor", "inertial unit", "GPS receiver", "radio link", "control surfaces"];
const PIVOT = { x: 584, y: 300 };
const HORIZON_R = 52;
const SKY = { x: PANELS[2].x, left: PANELS[2].x + 14, right: PANELS[2].x + P.w - 14, top: P.y + 14, bottom: PIVOT.y - 26 };

// Flight attitude, speed, altitude and position follow the scroll once the panels come alive.
const live = (p: number) => Math.max(0, p - 0.4);
const roll = (p: number) => Math.sin(live(p) * 14) * 0.32;
const pitch = (p: number) => Math.sin(live(p) * 9) * 13;
const speed = (p: number) => Math.round(74 + Math.sin(live(p) * 11) * 9 + live(p) * 20);
const altitude = (p: number) => Math.round((40 + live(p) * 620 + Math.sin(live(p) * 7) * 18) / 5) * 5;
const flightPath = (p: number) => {
  const a = Math.PI * (0.82 - Math.min(1, live(p) / 0.56) * 0.64);
  return { x: PIVOT.x + Math.cos(a) * 84, y: PIVOT.y - 70 - Math.sin(a) * 84 };
};

function Check({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const done = useRamp(progress, 0.46 + index * 0.035, 0.48 + index * 0.035);
  const y = P.y + 44 + index * 34;
  return (
    <g>
      <rect className="box" x={276} y={y - 12} width={18} height={18} rx={4} />
      <motion.path className="ln ln--good ln--strong" d={`M280 ${y - 3}l4 4l7 -8`} style={{ opacity: done }} />
      <text className="lbl" x={304} y={y + 1}>
        {CHECKS[index]}
      </text>
    </g>
  );
}

/** A boxed instrument reading beside the horizon: label on top, live value below. */
function Readout({ x, label, unit, value }: { x: number; label: string; unit: string; value: MotionValue<string> }) {
  return (
    <g transform={`translate(${x} ${P.y + P.h / 2 - 26})`}>
      <text className="lbl lbl--dim lbl--mid" x={20} y={-6}>
        {label}
      </text>
      <rect className="box" width={40} height={52} rx={6} />
      <rect className="edge edge--good" width={40} height={52} rx={6} />
      <motion.text className="pfd-value" x={20} y={27} textAnchor="middle">
        {value}
      </motion.text>
      <text className="lbl lbl--dim lbl--mid" x={20} y={43}>
        {unit}
      </text>
    </g>
  );
}

export function UavGround({ progress }: SceneProps) {
  const asking = useFall(progress, 0.36, 0.42);
  const alive = useRamp(progress, 0.4, 0.46);
  const cx = PANELS[0].x + P.w / 2;
  const cy = P.y + P.h / 2;
  const ground = useTransform(progress, (p) => {
    const r = roll(p);
    const [dx, dy] = [Math.cos(r) * 200, Math.sin(r) * 200];
    const [nx, ny] = [-Math.sin(r), Math.cos(r)];
    const [ox, oy] = [cx + nx * pitch(p), cy + ny * pitch(p)];
    return `M${ox - dx} ${oy - dy}L${ox + dx} ${oy + dy}L${ox + dx + nx * 300} ${oy + dy + ny * 300}L${ox - dx + nx * 300} ${oy - dy + ny * 300}Z`;
  });
  const speedText = useTransform(progress, (p) => String(speed(p)));
  const altitudeText = useTransform(progress, (p) => String(altitude(p)));

  // The aircraft follows the scroll, unless the visitor's pointer is over the antenna panel:
  // then the pointer is the aircraft and the antenna tracks it.
  const pointerX = useMotionValue(NaN);
  const pointerY = useMotionValue(NaN);
  const targetX = useTransform([progress, pointerX], ([p, px]: number[]) => (Number.isNaN(px) ? flightPath(p).x : px));
  const targetY = useTransform([progress, pointerY], ([p, py]: number[]) => (Number.isNaN(py) ? flightPath(p).y : py));
  const planeX = useSpring(targetX, { stiffness: 260, damping: 30 });
  const planeY = useSpring(targetY, { stiffness: 260, damping: 30 });
  const beam = useTransform([planeX, planeY], ([x, y]: number[]) => `M${PIVOT.x} ${PIVOT.y}L${x} ${y}`);
  const dish = useTransform([planeX, planeY], ([x, y]: number[]) => {
    const length = Math.hypot(x - PIVOT.x, y - PIVOT.y) || 1;
    const [ux, uy] = [(x - PIVOT.x) / length, (y - PIVOT.y) / length];
    const [mx, my] = [PIVOT.x + ux * 12, PIVOT.y + uy * 12];
    return `M${mx - uy * 11} ${my + ux * 11}Q${PIVOT.x + ux * 4} ${PIVOT.y + uy * 4} ${mx + uy * 11} ${my - ux * 11}`;
  });

  const follow = (event: PointerEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix || progress.get() < 0.44) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const at = point.matrixTransform(matrix.inverse());
    pointerX.set(Math.min(SKY.right, Math.max(SKY.left, at.x)));
    pointerY.set(Math.min(SKY.bottom, Math.max(SKY.top, at.y)));
  };
  const release = () => {
    pointerX.set(NaN);
    pointerY.set(NaN);
  };

  return (
    <Panel label="Three ground-station panels: a primary flight display with a moving horizon, airspeed and altitude; a pre-flight checklist ticking off sensors; and an antenna that follows the aircraft, or your pointer when it is over the panel.">
      <Statement tone="bad" opacity={asking}>
        the ground crew needs answers before and during every flight
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        ground-control software: flight display, pre-flight checks, antenna tracking
      </Statement>

      <defs>
        <clipPath id="uav-pfd">
          <circle cx={cx} cy={cy} r={HORIZON_R} />
        </clipPath>
      </defs>

      {PANELS.map((panel) => (
        <g key={panel.title}>
          <rect className="box" x={panel.x} y={P.y} width={P.w} height={P.h} rx={12} />
          <text className="lbl lbl--dim lbl--mid" x={panel.x + P.w / 2} y={P.y + P.h + 20}>
            {panel.title}
          </text>
          <motion.text className="lbl lbl--bad lbl--mid" x={panel.x + P.w / 2} y={P.y + P.h / 2 + 4} style={{ opacity: asking }}>
            {panel.ask}
          </motion.text>
        </g>
      ))}

      <motion.g style={{ opacity: alive }}>
        <g clipPath="url(#uav-pfd)">
          <circle className="pfd-sky" cx={cx} cy={cy} r={HORIZON_R} />
          <motion.path className="pfd-ground" d={ground} />
        </g>
        <circle className="ln" cx={cx} cy={cy} r={HORIZON_R} />
        <path className="ln ln--strong" d={`M${cx - 32} ${cy}H${cx - 10}M${cx + 10} ${cy}H${cx + 32}M${cx} ${cy - 4}V${cy + 4}`} />
        <Readout x={PANELS[0].x + 4} label="speed" unit="km/h" value={speedText} />
        <Readout x={PANELS[0].x + P.w - 44} label="alt" unit="m" value={altitudeText} />

        {CHECKS.map((_, i) => (
          <Check key={i} index={i} progress={progress} />
        ))}

        <path className="ln ln--dash" d={`M${PIVOT.x - 84} ${PIVOT.y - 70}A84 84 0 0 1 ${PIVOT.x + 84} ${PIVOT.y - 70}`} />
        <motion.path className="ln ln--good" d={beam} />
        <motion.path className="ln ln--good ln--strong" d={dish} />
        <path className="ln ln--strong" d={`M${PIVOT.x} ${PIVOT.y}V${PIVOT.y + 18}M${PIVOT.x - 16} ${PIVOT.y + 18}H${PIVOT.x + 16}`} />
        <circle className="f-teal" cx={PIVOT.x} cy={PIVOT.y} r={4} />
        <motion.g style={{ x: planeX, y: planeY }}>
          <path className="f-ink" d="M-10 1L0 -5L10 1L0 -1Z" />
          <path className="ln ln--strong" d="M0 -1V7" />
        </motion.g>
        <text className="lbl lbl--good lbl--mid" x={PANELS[2].x + P.w / 2} y={P.y + P.h + 38}>
          move your pointer over the panel
        </text>
      </motion.g>

      <Chip x={36} y={404} text="✓ hardware integration" opacity={useRamp(progress, 0.74, 0.8)} />
      <Chip x={36} y={438} text="✓ flight testing" opacity={useRamp(progress, 0.8, 0.86)} />
      <motion.text className="lbl lbl--dim" x={230} y={438} style={{ opacity: useRamp(progress, 0.8, 0.86) }}>
        validated on real aircraft, not only in simulation
      </motion.text>

      <rect className="hit" x={PANELS[2].x} y={P.y} width={P.w} height={P.h} rx={12} onPointerMove={follow} onPointerLeave={release} />
    </Panel>
  );
}
