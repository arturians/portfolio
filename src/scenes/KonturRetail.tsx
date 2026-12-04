import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, frac, lerp, useFall, useRamp, type SceneProps } from "./kit";

const Y = 200;
// Stations sit on the line as small nodes, so the messages passing through stay visible.
const STOPS = [
  { cx: 308, name: "retailer systems" },
  { cx: 436, name: "message queue" },
  { cx: 564, name: "EDI provider" },
];
const NODE = 22;
const LINE = { from: 250, to: STOPS[2].cx + NODE / 2 };
const SUPPLIERS = Array.from({ length: 6 }, (_, i) => ({ x: 648, y: 104 + i * 38 }));
const DIAL = { cx: 360, cy: 410, r: 50 };

// Stores scattered over a wide area: a fixed pseudo-random spread, denser towards one side.
const STORES = (() => {
  const points: { x: number; y: number }[] = [];
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (points.length < 96) {
    const u = next();
    const x = 30 + Math.pow(u, 1.5) * 206;
    const y = 104 + next() * 196;
    if (((x - 133) / 108) ** 2 + ((y - 202) / 100) ** 2 < 1) points.push({ x, y });
  }
  return points;
})();

function Stop({ stop, index, progress }: { stop: (typeof STOPS)[number]; index: number; progress: MotionValue<number> }) {
  const joined = useRamp(progress, 0.44 + index * 0.04, 0.48 + index * 0.04);
  return (
    <g transform={`translate(${stop.cx - NODE / 2} ${Y - NODE / 2})`}>
      <rect className="box" width={NODE} height={NODE} rx={6} />
      <motion.rect className="edge edge--good" width={NODE} height={NODE} rx={6} style={{ opacity: joined }} />
      <text className={`lbl ${index === STOPS.length - 1 ? "lbl--end" : "lbl--mid"}`} x={index === STOPS.length - 1 ? NODE : NODE / 2} y={index === STOPS.length - 1 ? -10 : NODE + 18}>
        {stop.name}
      </text>
    </g>
  );
}

/** One message with its own clock: the ring is how much of its ten minutes it has used. */
function Message({ index, progress, opacity }: { index: number; progress: MotionValue<number>; opacity: MotionValue<number> }) {
  const t = (p: number) => frac(p * 2.5 + index / 6);
  const target = SUPPLIERS[index % SUPPLIERS.length];
  const x = useTransform(progress, (p) => (t(p) < 0.78 ? lerp(LINE.from, LINE.to, t(p) / 0.78) : lerp(LINE.to, target.x, (t(p) - 0.78) / 0.22)));
  const y = useTransform(progress, (p) => (t(p) < 0.78 ? Y : lerp(Y, target.y + 14, (t(p) - 0.78) / 0.22)));
  const used = useTransform(progress, (p) => t(p) * 0.38);
  return (
    <motion.g style={{ x, y, opacity }}>
      <circle className="msg-clock" r={8} />
      <g transform="rotate(-90)">
        <motion.circle className="ln ln--good" r={8} style={{ pathLength: used }} />
      </g>
      <circle className="f-teal" r={3} />
    </motion.g>
  );
}

export function KonturRetail({ progress }: SceneProps) {
  const pending = useFall(progress, 0.36, 0.42);
  const connected = useRamp(progress, 0.42, 0.58);
  const flowing = useRamp(progress, 0.52, 0.58);
  const inTime = useRamp(progress, 0.68, 0.74);
  const fan = SUPPLIERS.map((s) => `M${LINE.to} ${Y}L${s.x} ${s.y + 14}`).join("");

  return (
    <Panel label="About twenty thousand stores spread across the country send messages through the retailer's systems and a message queue to the EDI provider, which is connected to all suppliers. Every message carries its own ten-minute clock.">
      <Statement tone="bad" opacity={pending}>
        hard SLO: every single message delivered within 10 minutes
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        one integration, owned end to end: built, tested, launched, extended
      </Statement>

      <text className="lbl lbl--dim" x={28} y={92}>
        ~20K stores across the country
      </text>
      {STORES.map((s, i) => (
        <rect key={i} className="store-dot" x={s.x - 2.5} y={s.y - 2.5} width={5} height={5} rx={1.2} />
      ))}
      <path className="ln ln--thin" d={[3, 17, 29, 41, 58, 66, 80, 91].map((i) => `M${STORES[i].x} ${STORES[i].y}L${LINE.from} ${Y}`).join("")} />

      <text className="lbl lbl--dim lbl--end" x={692} y={92}>
        all suppliers
      </text>
      {SUPPLIERS.map((s) => (
        <path key={s.y} className="box--soft" d={`M${s.x} ${s.y + 10}L${s.x + 18} ${s.y}L${s.x + 36} ${s.y + 10}V${s.y + 28}H${s.x}Z`} />
      ))}

      <motion.path className="ln ln--bad ln--dash" d={`M${LINE.from} ${Y}H${LINE.to}${fan}`} style={{ opacity: pending }} />
      <motion.path className="ln ln--good" d={`M${LINE.from} ${Y}H${LINE.to}${fan}`} style={{ opacity: connected }} />
      {STOPS.map((stop, i) => (
        <Stop key={stop.name} stop={stop} index={i} progress={progress} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Message key={i} index={i} progress={progress} opacity={flowing} />
      ))}

      <g transform={`translate(${DIAL.cx} ${DIAL.cy})`}>
        <circle className="ln" r={DIAL.r} />
        <motion.circle className="edge edge--bad" r={DIAL.r} style={{ opacity: pending }} />
        <motion.circle className="edge edge--good" r={DIAL.r} style={{ opacity: inTime }} />
        <text className="ttl" y={-2} textAnchor="middle">
          10:00
        </text>
        <text className="lbl lbl--dim lbl--mid" y={16}>
          per message
        </text>
      </g>
      <motion.g style={{ opacity: pending }}>
        <text className="lbl lbl--bad" x={DIAL.cx + 66} y={DIAL.cy - 4}>
          end to end, for each message
        </text>
        <text className="lbl lbl--bad" x={DIAL.cx + 66} y={DIAL.cy + 12}>
          contract penalty if one is late
        </text>
      </motion.g>
      <motion.g style={{ opacity: inTime }}>
        <text className="lbl lbl--good" x={DIAL.cx + 66} y={DIAL.cy - 4}>
          each message carries its own clock
        </text>
        <text className="lbl lbl--good" x={DIAL.cx + 66} y={DIAL.cy + 12}>
          the ring shows how much it has used
        </text>
      </motion.g>
      <Chip x={28} y={DIAL.cy - 12} text="150–200K messages a day" opacity={useRamp(progress, 0.8, 0.86)} />
    </Panel>
  );
}
