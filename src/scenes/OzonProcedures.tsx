import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, clamp01, ease, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const BIN = { x: 210, y: 148, w: 42, h: 54, stepX: 48, stepY: 60 };
const binX = (i: number) => BIN.x + (i % 4) * BIN.stepX;
const binY = (i: number) => BIN.y + Math.floor(i / 4) * BIN.stepY;
const PICKS = [0, 6, 9]; // the three shelf bins every order in this picture draws from
const HOME = { x: 190, y: 344 };
const WALL = { x: 470, y: 150, w: 90, h: 50, step: 62 };
const STEPS = ["1 replenishment", "2 order placement", "3 picking", "4 consolidation into parcels"];
const STEP_X = [36, 176, 330, 430];

// Everything follows the scroll. One order passes through the four procedures in turn; the
// spans below are in "floor time" units (0..CYCLE), and RUNS maps each order onto a stretch
// of scroll. Two orders share the scene, so every step has room to play slowly.
const CYCLE = 13000;
const REFILL = [0, 2600];
const PLACE = [2600, 5000];
const PICK = [5000, 10200];
const SORT = [10200, 12600];
const STEP_SPANS = [REFILL, PLACE, PICK, SORT];
const STOP_AT = [6300, 7600, 8900]; // when the picker reaches each of the three bins
const RUNS: [number, number][] = [
  [0.05, 0.52],
  [0.55, 0.97],
];

type Now = { order: number; at: number };
/** Which order is in progress at this scroll position and how far into its cycle; null in between. */
const current = (p: number): Now | null => {
  const order = RUNS.findIndex(([from, to]) => p >= from && p <= to);
  if (order < 0) return null;
  const [from, to] = RUNS[order];
  return { order, at: ((p - from) / (to - from)) * CYCLE };
};
/** Scroll progress at which `order` reaches floor time `at`. */
const progressAt = (order: number, at: number) => lerp(RUNS[order][0], RUNS[order][1], at / CYCLE);
const since = (p: number, from: number) => clamp01((p - from) / 0.012);

const stop = (k: number) => ({ x: binX(PICKS[k]) + BIN.w / 2, y: binY(PICKS[k]) + BIN.h - 8 });
const drop = (order: number) => ({ x: WALL.x - 14, y: WALL.y + order * WALL.step + WALL.h / 2 });

function pickerAt(now: Now | null): { x: number; y: number } {
  if (!now) return HOME;
  const route: [number, { x: number; y: number }][] = [
    [PICK[0], HOME],
    [STOP_AT[0], stop(0)],
    [STOP_AT[1], stop(1)],
    [STOP_AT[2], stop(2)],
    [SORT[0], drop(now.order)],
    [SORT[1], HOME],
  ];
  if (now.at <= route[0][0]) return HOME;
  for (let i = 1; i < route.length; i++) {
    const [t0, a] = route[i - 1];
    const [t1, b] = route[i];
    if (now.at <= t1) {
      const k = ease(clamp01((now.at - t0) / (t1 - t0)));
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
    }
  }
  return HOME;
}

const carried = (now: Now | null) => (!now || now.at >= SORT[0] ? 0 : STOP_AT.filter((t) => now.at >= t).length);

/** Stock level of the first bin: low, refilled by replenishment, drawn down again by the pick. */
const stock = (now: Now | null) => {
  if (!now) return 0.18;
  if (now.at < 1600) return 0.18;
  if (now.at < 2400) return lerp(0.18, 1, (now.at - 1600) / 800);
  return now.at < STOP_AT[0] ? 1 : 0.18;
};

function Item({ kind, x, y }: { kind: number; x: number; y: number }) {
  if (kind === 0) return <rect className="f-violet" x={x - 5} y={y - 5} width={10} height={10} rx={2} />;
  if (kind === 1) return <circle className="f-sky" cx={x} cy={y} r={5.5} />;
  return <path className="f-amber" d={`M${x} ${y - 6}L${x + 6} ${y + 5}H${x - 6}Z`} />;
}

function Carried({ slot, progress }: { slot: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, (p): number => (carried(current(p)) > slot ? 1 : 0));
  return (
    <motion.g style={{ opacity }}>
      <Item kind={slot} x={-10 + slot * 10} y={17} />
    </motion.g>
  );
}

function Order({ order, progress }: { order: number; progress: MotionValue<number> }) {
  const placed = useTransform(progress, (p) => since(p, progressAt(order, PLACE[0])));
  const sorted = useTransform(progress, (p) => since(p, progressAt(order, SORT[0])));
  const packed = useTransform(progress, (p) => since(p, progressAt(order, SORT[0] + 1200)));
  const y = WALL.y + order * WALL.step;
  return (
    <>
      <motion.g style={{ opacity: placed }} transform={`translate(${250 + order * 52} 78)`}>
        <rect className="box" width={46} height={30} rx={5} />
        {[0, 1, 2].map((k) => (
          <Item key={k} kind={k} x={11 + k * 12} y={15} />
        ))}
      </motion.g>
      <rect className="box" x={WALL.x} y={y} width={WALL.w} height={WALL.h} rx={6} />
      <text className="lbl lbl--dim" x={WALL.x + 8} y={y + 16}>
        order {order + 1}
      </text>
      <motion.g style={{ opacity: sorted }}>
        {[0, 1, 2].map((k) => (
          <Item key={k} kind={k} x={WALL.x + 20 + k * 22} y={y + 34} />
        ))}
      </motion.g>
      <motion.g style={{ opacity: packed }}>
        <path className="ln ln--good" d={`M${WALL.x + WALL.w} ${y + WALL.h / 2}H600`} />
        <rect className="box" x={604} y={y + 3} width={56} height={44} rx={5} />
        <rect className="edge edge--good" x={604} y={y + 3} width={56} height={44} rx={5} />
        <path className="ln" d={`M604 ${y + 16}H660`} />
        <text className="lbl lbl--good" x={668} y={y + 29}>
          ✓
        </text>
      </motion.g>
    </>
  );
}

function Step({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const active = useTransform(progress, (p): number => {
    const now = current(p);
    return now && now.at >= STEP_SPANS[index][0] && now.at < STEP_SPANS[index][1] ? 1 : 0;
  });
  return (
    <>
      <Chip x={STEP_X[index]} y={388} text={STEPS[index]} tone="plain" />
      <Chip x={STEP_X[index]} y={388} text={STEPS[index]} opacity={active} />
    </>
  );
}

export function OzonProcedures({ progress }: SceneProps) {
  const level = useTransform(progress, (p) => stock(current(p)));
  const low = useTransform(level, (v): number => (v < 0.3 ? 1 : 0));
  const fine = useTransform(level, (v): number => (v < 0.3 ? 0 : 1));
  const palletX = useTransform(progress, (p) => lerp(104, binX(0) - 34, ease(clamp01(((current(p)?.at ?? 0) - 300) / 1500))));
  const pallet = useTransform(progress, (p): number => {
    const at = current(p)?.at ?? -1;
    return at >= 200 && at < 2100 ? 1 : 0;
  });
  const tasks = useTransform(progress, (p) => {
    const at = current(p)?.at ?? -1;
    return at < 0 ? 0 : Math.min(clamp01((at - PLACE[0] - 700) / 400), 1 - clamp01((at - STOP_AT[2]) / 400));
  });
  const x = useTransform(progress, (p) => pickerAt(current(p)).x);
  const y = useTransform(progress, (p) => pickerAt(current(p)).y);
  const working = useRamp(progress, 0.03, 0.06);
  const taskLines = useTransform(progress, (p) => {
    const order = current(p)?.order ?? 0;
    const from = { x: 250 + order * 52 + 23, y: 108 };
    return PICKS.map((bin) => `M${from.x} ${from.y}L${binX(bin) + BIN.w / 2} ${binY(bin) + 6}`).join("");
  });

  return (
    <Panel label="A warehouse floor: reserve storage refills the pick shelves, an order becomes picking tasks, a picker collects the items, and each order's items are gathered at a sorting wall and packed into a parcel.">
      <Statement tone="plain" opacity={useFall(progress, 0.31, 0.34)}>
        the procedures every order in the warehouse depends on
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.35, 0.38, 0.64, 0.67)}>
        the business logic behind each of them
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.68, 0.72)}>
        shelves top up, orders become tasks, items become parcels
      </Statement>

      <text className="lbl lbl--dim" x={36} y={132}>
        reserve storage
      </text>
      {[0, 1, 2].map((col) => (
        <g key={col} transform={`translate(${36 + col * 34} 148)`}>
          <rect className="box" width={28} height={174} rx={4} />
          {[0, 1, 2, 3, 4].map((row) => (
            <rect key={row} className="f-dim" x={4} y={8 + row * 33} width={20} height={24} rx={3} />
          ))}
        </g>
      ))}
      <motion.rect className="f-violet" y={binY(0) + 18} width={30} height={18} rx={3} style={{ x: palletX, opacity: pallet }} />

      <text className="lbl lbl--dim" x={BIN.x} y={132}>
        pick shelves
      </text>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <rect className="box" x={binX(i)} y={binY(i)} width={BIN.w} height={BIN.h} rx={5} />
          {PICKS.includes(i) ? <Item kind={PICKS.indexOf(i)} x={binX(i) + BIN.w / 2 + 4} y={binY(i) + 20} /> : <rect className="f-dim" x={binX(i) + 16} y={binY(i) + 14} width={16} height={12} rx={3} />}
          {i !== 0 && <rect className="f-teal" x={binX(i) + 5} y={binY(i) + 8 + (i % 3) * 8} width={5} height={38 - (i % 3) * 8} rx={2.5} opacity={0.5} />}
        </g>
      ))}
      <g transform={`translate(${binX(0) + 5} ${binY(0) + 8})`}>
        <motion.rect className="f-teal" width={5} height={38} rx={2.5} style={{ scaleY: level, originY: 1, opacity: fine }} />
        <motion.rect className="f-coral" width={5} height={38} rx={2.5} style={{ scaleY: level, originY: 1, opacity: low }} />
      </g>
      <motion.text className="lbl lbl--bad" x={binX(0)} y={binY(0) - 5} style={{ opacity: low }}>
        low
      </motion.text>

      <text className="lbl lbl--dim" x={250} y={68}>
        customer orders
      </text>
      <motion.path className="ln ln--good ln--dash" d={taskLines} style={{ opacity: tasks }} />
      <motion.text className="lbl lbl--good" x={416} y={122} style={{ opacity: tasks }}>
        picking tasks
      </motion.text>

      <text className="lbl lbl--dim" x={WALL.x} y={132}>
        sorting wall
      </text>
      <text className="lbl lbl--dim" x={604} y={132}>
        parcels
      </text>
      {RUNS.map((_, order) => (
        <Order key={order} order={order} progress={progress} />
      ))}

      <motion.g style={{ x, y, opacity: working }}>
        <circle className="f-teal" r={6} />
        <rect className="box" x={-18} y={9} width={36} height={16} rx={3} />
        {[0, 1, 2].map((slot) => (
          <Carried key={slot} slot={slot} progress={progress} />
        ))}
      </motion.g>

      {STEPS.map((_, i) => (
        <Step key={i} index={i} progress={progress} />
      ))}
      <motion.text className="lbl lbl--dim" x={36} y={446} style={{ opacity: useRamp(progress, 0.7, 0.76) }}>
        picking draws the shelf down, replenishment brings it back up, and the loop repeats for every order
      </motion.text>
    </Panel>
  );
}
