import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, clamp01, ease, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const APP = { x: 36, y: 104, w: 164, h: 244 };
const LANES = { x: 440, w: 244, top: 96, gap: 8 };
// Partition heights: the lopsided layout first, the even layout after AWS added partitions.
const BEFORE = [96, 16, 16, 86, 16, 24];
const AFTER = BEFORE.map(() => BEFORE.reduce((a, b) => a + b, 0) / BEFORE.length);
const CROWDED = [0, 3]; // the oversized partitions that took most of the traffic

// The requests one save used to make. `goneAt` is the scroll progress at which a request stops
// being needed, `instead` says what replaced it, and `runs` are the stretches of scroll during
// which its round trip plays: one full save with three requests, then one with two, then single ones.
const TRIPS: { y: number; name: string; goneAt: number | null; instead: string; runs: [number, number][] }[] = [
  { y: 176, name: "look up latest version id", goneAt: 0.4, instead: "answered from the cache, no request", runs: [[0.02, 0.13]] },
  {
    y: 240,
    name: "tag the previous version",
    goneAt: 0.66,
    instead: "sent as part of the save, no request",
    runs: [
      [0.14, 0.25],
      [0.43, 0.53],
    ],
  },
  {
    y: 304,
    name: "save the new snapshot",
    goneAt: null,
    instead: "",
    runs: [
      [0.26, 0.37],
      [0.54, 0.64],
      [0.7, 0.82],
      [0.84, 0.96],
    ],
  },
];
const WIRE = { from: APP.x + APP.w, to: LANES.x };

/** 0 = original partitioning, 1 = repartitioned. */
const fixed = (p: number) => ease(clamp01((p - 0.38) / 0.08));

function lane(i: number, p: number): { y: number; h: number } {
  const b = fixed(p);
  let y = LANES.top;
  for (let k = 0; k < i; k++) y += lerp(BEFORE[k], AFTER[k], b) + LANES.gap;
  return { y, h: lerp(BEFORE[i], AFTER[i], b) };
}

const lanePath = (i: number, p: number) => {
  const { y, h } = lane(i, p);
  const r = Math.min(8, h / 2);
  const { x, w } = LANES;
  return `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
};

function Partition({ index, progress, crowded }: { index: number; progress: MotionValue<number>; crowded: MotionValue<number> }) {
  const d = useTransform(progress, (p) => lanePath(index, p));
  const healthy = useTransform(progress, [0.44, 0.54], [0, 0.16]);
  const overloaded = useTransform(crowded, [0, 1], [0, 0.4]);
  return (
    <>
      <motion.path className="box" d={d} />
      <motion.path className="f-teal" d={d} style={{ opacity: healthy }} />
      {CROWDED.includes(index) && <motion.path className="f-coral" d={d} style={{ opacity: overloaded }} />}
    </>
  );
}

/** One request of the save: it travels to the store and its response comes back. */
function Trip({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const trip = TRIPS[index];
  const goneAt = trip.goneAt ?? 2;
  // How far along its round trip this wire's ball is (0 → 1), or null between runs.
  const leg = (p: number): number | null => {
    const run = trip.runs.find(([from, to]) => p >= from && p <= to);
    return run ? (p - run[0]) / (run[1] - run[0]) : null;
  };
  const x = useTransform(progress, (p) => {
    const u = leg(p) ?? 0;
    return lerp(WIRE.from, WIRE.to, u < 0.5 ? u * 2 : 2 - u * 2);
  });
  const request = useTransform(progress, (p): number => {
    const u = leg(p);
    return u !== null && u < 0.5 ? 1 : 0;
  });
  const response = useTransform(progress, (p): number => {
    const u = leg(p);
    return u !== null && u >= 0.5 ? 1 : 0;
  });
  const wire = useTransform(progress, [goneAt - 0.02, goneAt + 0.02], trip.goneAt === null ? [1, 1] : [1, 0.25]);
  const replaced = useRamp(progress, goneAt, goneAt + 0.04);
  const remaining = useRamp(progress, 0.66, 0.7);

  return (
    <g>
      <motion.g style={{ opacity: wire }}>
        <path className="ln" d={`M${WIRE.from} ${trip.y}H${WIRE.to}`} />
        <path className="ln" d={`M${WIRE.to - 8} ${trip.y - 5}L${WIRE.to} ${trip.y}L${WIRE.to - 8} ${trip.y + 5}M${WIRE.from + 8} ${trip.y - 5}L${WIRE.from} ${trip.y}L${WIRE.from + 8} ${trip.y + 5}`} />
        <text className="lbl lbl--dim lbl--mid" x={(WIRE.from + WIRE.to) / 2} y={trip.y - 10}>
          {index + 1} · {trip.name}
        </text>
      </motion.g>
      {trip.goneAt === null ? (
        <motion.path className="ln ln--good" d={`M${WIRE.from} ${trip.y}H${WIRE.to}`} style={{ opacity: remaining }} />
      ) : (
        <motion.text className="lbl lbl--good lbl--mid" x={(WIRE.from + WIRE.to) / 2} y={trip.y + 16} style={{ opacity: replaced }}>
          {trip.instead}
        </motion.text>
      )}
      <motion.circle className="f-ink" r={6} cy={trip.y} style={{ x, opacity: request }} />
      <motion.circle className="f-sky" r={6} cy={trip.y} style={{ x, opacity: response }} />
    </g>
  );
}

function Note({ y, before, after, progress }: { y: number; before: string; after: string; progress: MotionValue<number> }) {
  return (
    <>
      <motion.text className="lbl lbl--bad" x={28} y={y} style={{ opacity: useFall(progress, 0.36, 0.42) }}>
        {before}
      </motion.text>
      <motion.text className="lbl lbl--good" x={28} y={y} style={{ opacity: useRamp(progress, 0.67, 0.72) }}>
        {after}
      </motion.text>
    </>
  );
}

export function Snapshots({ progress }: SceneProps) {
  const crowded = useFall(progress, 0.36, 0.4);
  const cache = useRamp(progress, 0.39, 0.43);
  const three = useFall(progress, 0.39, 0.41);
  const two = useWindow(progress, 0.41, 0.43, 0.65, 0.67);
  const one = useRamp(progress, 0.67, 0.69);

  return (
    <Panel label="An application saves a snapshot to storage. At first each save makes three requests into lopsided, overloaded partitions. Then the storage is repartitioned, a cache removes the version lookup, the tagging moves into the save request, and one request per save remains.">
      <Statement tone="bad" opacity={crowded}>
        three requests for every save, into badly partitioned storage
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.4, 0.44, 0.66, 0.69)}>
        partitions added by AWS, version id cached, tagging folded into the save
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.7, 0.74)}>
        one request per save: lower latency, lower cost
      </Statement>

      <g transform="translate(692 40)" textAnchor="end">
        <text className="lbl lbl--dim">requests per save</text>
        <motion.text className="big lbl--bad" y={44} style={{ opacity: three }}>
          3
        </motion.text>
        <motion.text className="big lbl--ink" y={44} style={{ opacity: two }}>
          2
        </motion.text>
        <motion.text className="big lbl--good" y={44} style={{ opacity: one }}>
          1
        </motion.text>
      </g>

      <rect className="box" x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx={12} />
      <text className="ttl" x={APP.x + 14} y={APP.y + 24}>
        application
      </text>
      <text className="lbl lbl--dim" x={APP.x + 14} y={APP.y + 42}>
        saving a snapshot
      </text>
      <motion.g style={{ opacity: cache }}>
        <rect className="chip chip--good" x={APP.x + 12} y={TRIPS[0].y - 20} width={APP.w - 24} height={40} rx={10} />
        <text className="lbl lbl--good lbl--mid" x={APP.x + APP.w / 2} y={TRIPS[0].y - 3}>
          version-id cache
        </text>
        <text className="lbl lbl--good lbl--mid" x={APP.x + APP.w / 2} y={TRIPS[0].y + 12}>
          ✓ from the last save
        </text>
      </motion.g>
      <g transform={`translate(${APP.x + 14} ${APP.y + APP.h - 34})`}>
        <circle className="f-ink" cx={5} cy={0} r={5} />
        <text className="lbl" x={18} y={4}>
          request
        </text>
        <circle className="f-sky" cx={5} cy={18} r={5} />
        <text className="lbl" x={18} y={22}>
          response
        </text>
      </g>

      <text className="lbl lbl--dim" x={LANES.x} y={84}>
        storage partitions
      </text>
      {BEFORE.map((_, i) => (
        <Partition key={i} index={i} progress={progress} crowded={crowded} />
      ))}

      {TRIPS.map((_, i) => (
        <Trip key={i} index={i} progress={progress} />
      ))}

      <Note y={424} before="1 · some key prefixes had no dedicated partitions" after="1 · dedicated partitions per prefix, added by AWS for us" progress={progress} />
      <Note y={444} before="2 · three requests per save: the store answered with slow-down errors" after="2 · version id from a cache, tagging inside the save: one request" progress={progress} />

      <Chip x={28} y={464} text="↓ requests to the store" opacity={useRamp(progress, 0.78, 0.83)} />
      <Chip x={360} y={464} anchor="middle" text="↓ store latency" opacity={useRamp(progress, 0.83, 0.88)} />
      <Chip x={692} y={464} anchor="end" text="↓ storage cost" opacity={useRamp(progress, 0.88, 0.93)} />
    </Panel>
  );
}
