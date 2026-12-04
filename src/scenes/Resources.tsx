import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, clamp01, ease, useFall, useRamp, type SceneProps } from "./kit";

const OWNERS = [
  { name: "board A", y: 96 },
  { name: "board B", y: 146 },
  { name: "template", y: 196 },
  { name: "board C", y: 262 },
];
const OWNER = { x: 36, w: 110, h: 36 };
const TABLE = { x: 226, y: 88, w: 248, h: 248 };
const FILE = { size: 30, x: 548, y: 96, step: 38 };
const STATES = ["new", "active", "moving", "deleted"];
const STATE = { x: 110, w: 92, gap: 44, y: 372 };

type Row = { file: number; owner: number; copy?: boolean };
const ROWS: Row[] = [
  { file: 0, owner: 0 },
  { file: 1, owner: 0 },
  { file: 5, owner: 1 },
  { file: 8, owner: 2 },
  { file: 9, owner: 2 },
  { file: 8, owner: 3, copy: true },
  { file: 9, owner: 3, copy: true },
];

const rowY = (i: number) => TABLE.y + 58 + i * 26;
const fileX = (n: number) => FILE.x + (n % 4) * FILE.step;
const fileY = (n: number) => FILE.y + Math.floor(n / 4) * FILE.step;
const fileName = (n: number) => `file ${String(n + 1).padStart(2, "0")}`;

function IndexRow({ row, index, progress }: { row: Row; index: number; progress: MotionValue<number> }) {
  const t = row.copy ? 0.74 + (index - 5) * 0.04 : 0.37 + index * 0.012;
  const shown = useRamp(progress, t, t + 0.02);
  const linked = useRamp(progress, t + 0.02, t + 0.07);
  const y = rowY(index);
  const owner = OWNERS[row.owner];
  return (
    <>
      <motion.path className="ln ln--good" d={`M${OWNER.x + OWNER.w} ${owner.y + OWNER.h / 2}L${TABLE.x} ${y - 4}`} style={{ pathLength: linked, opacity: linked }} />
      <motion.path className="ln ln--good" d={`M${TABLE.x + TABLE.w} ${y - 4}L${fileX(row.file)} ${fileY(row.file) + FILE.size / 2}`} style={{ pathLength: linked, opacity: linked }} />
      <motion.text className={`lbl code${row.copy ? " lbl--good" : ""}`} x={TABLE.x + 16} y={y} style={{ opacity: shown }}>
        {`${fileName(row.file)} → ${owner.name.padEnd(8)} · active`}
      </motion.text>
    </>
  );
}

const tokenAt = (state: number) => STATE.x + 14 + state * (STATE.w + STATE.gap);

/** A lifecycle state; it lights up while the file's marker is in it. */
function StatePill({ name, index, tokenX }: { name: string; index: number; tokenX: MotionValue<number> }) {
  const x = STATE.x + index * (STATE.w + STATE.gap);
  const here = useTransform(tokenX, (v) => 1 - clamp01(Math.abs(v - tokenAt(index)) / 40));
  return (
    <g>
      <rect className="chip chip--plain" x={x} y={STATE.y} width={STATE.w} height={26} rx={13} />
      <motion.rect className="chip chip--good" x={x} y={STATE.y} width={STATE.w} height={26} rx={13} style={{ opacity: here }} />
      <text className="chip__text chip__text--plain" x={x + STATE.w / 2 + 6} y={STATE.y + 17} textAnchor="middle">
        {name}
      </text>
      {index > 0 && <path className="ln" d={`M${x - STATE.gap + 6} ${STATE.y + 13}H${x - 6}M${x - 12} ${STATE.y + 8}L${x - 6} ${STATE.y + 13}L${x - 12} ${STATE.y + 18}`} />}
    </g>
  );
}

// What each transition means, shown under the state it leads to while it happens.
const MOVES = [
  { text: "upload committed: the file is in use", state: 1, from: 0.46, to: 0.53 },
  { text: "a copy or move begins", state: 2, from: 0.54, to: 0.61 },
  { text: "finished: active again", state: 1, from: 0.62, to: 0.7 },
];

function Move({ move, progress }: { move: (typeof MOVES)[number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [move.from, move.from + 0.02, move.to - 0.02, move.to], [0, 1, 1, 0]);
  return (
    <motion.text className="lbl lbl--good lbl--mid" x={STATE.x + move.state * (STATE.w + STATE.gap) + STATE.w / 2} y={STATE.y + 46} style={{ opacity }}>
      {move.text}
    </motion.text>
  );
}

export function Resources({ progress }: SceneProps) {
  const guessing = useFall(progress, 0.33, 0.37);
  const table = useRamp(progress, 0.35, 0.39);
  const machine = useRamp(progress, 0.4, 0.44);
  // One file's life, each transition given its own stretch of scroll with a pause in between.
  const tokenX = useTransform(progress, [0.45, 0.51, 0.53, 0.59, 0.61, 0.67], [0, 1, 1, 2, 2, 1].map(tokenAt), { ease });
  const inserted = useRamp(progress, 0.7, 0.74);

  return (
    <Panel label="Boards and a template on the left, stored files on the right. First ownership is guessed each time; then an index records which file belongs to whom and in which state, and inserting a template adds index entries instead of copying files.">
      <Statement tone="bad" opacity={guessing}>
        which file belongs to whom is worked out again every time
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.38, 0.43)}>
        one index: every file, its owner and its lifecycle state
      </Statement>

      {OWNERS.map((owner, i) => (
        <motion.g key={owner.name} style={{ opacity: i === 3 ? inserted : undefined }} transform={`translate(${OWNER.x} ${owner.y})`}>
          <rect className="box" width={OWNER.w} height={OWNER.h} rx={8} />
          {i === 3 && <rect className="edge edge--good" width={OWNER.w} height={OWNER.h} rx={8} />}
          <text className="lbl lbl--mid" x={OWNER.w / 2} y={22}>
            {owner.name}
          </text>
        </motion.g>
      ))}
      <motion.text className="lbl lbl--good" x={OWNER.x} y={OWNERS[3].y + OWNER.h + 18} style={{ opacity: useRamp(progress, 0.82, 0.87) }}>
        template inserted:
      </motion.text>
      <motion.text className="lbl lbl--good" x={OWNER.x} y={OWNERS[3].y + OWNER.h + 33} style={{ opacity: useRamp(progress, 0.82, 0.87) }}>
        0 files copied
      </motion.text>

      <text className="lbl lbl--dim" x={FILE.x} y={84}>
        stored files
      </text>
      {Array.from({ length: 12 }, (_, n) => (
        <rect key={n} className="file" x={fileX(n)} y={fileY(n)} width={FILE.size} height={FILE.size} rx={5} />
      ))}

      <motion.g style={{ opacity: guessing }}>
        {[
          [0, 2],
          [0, 7],
          [1, 4],
          [1, 9],
          [2, 0],
          [2, 10],
        ].map(([o, f]) => (
          <path key={`${o}-${f}`} className="ln ln--bad ln--dash" d={`M${OWNER.x + OWNER.w} ${OWNERS[o].y + OWNER.h / 2}L${fileX(f)} ${fileY(f) + FILE.size / 2}`} />
        ))}
        <text className="big lbl--bad" x={340} y={190} textAnchor="middle">
          ?
        </text>
      </motion.g>

      <motion.g style={{ opacity: table }}>
        <rect className="box" x={TABLE.x} y={TABLE.y} width={TABLE.w} height={TABLE.h} rx={12} />
        <rect className="edge edge--good" x={TABLE.x} y={TABLE.y} width={TABLE.w} height={TABLE.h} rx={12} />
        <text className="ttl" x={TABLE.x + 16} y={TABLE.y + 28}>
          resource index
        </text>
      </motion.g>
      {ROWS.map((row, i) => (
        <IndexRow key={i} row={row} index={i} progress={progress} />
      ))}

      <motion.g style={{ opacity: machine }}>
        <text className="lbl lbl--dim" x={STATE.x} y={STATE.y - 12}>
          each file moves through explicit states; failed steps are retried
        </text>
        {STATES.map((name, i) => (
          <StatePill key={name} name={name} index={i} tokenX={tokenX} />
        ))}
        <motion.circle className="f-teal" r={5} cy={STATE.y + 13} style={{ x: tokenX }} />
        {MOVES.map((move) => (
          <Move key={move.text} move={move} progress={progress} />
        ))}
      </motion.g>

      <Chip x={28} y={446} text="~200M boards · billions of file relationships" opacity={useRamp(progress, 0.86, 0.9)} />
      <Chip x={692} y={446} anchor="end" text="lookups at p99 < 2 ms" opacity={useRamp(progress, 0.89, 0.93)} />
    </Panel>
  );
}
