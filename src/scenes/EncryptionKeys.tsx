import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const COLS = 8;
const ROWS = 4;
const TILE = { w: 62, h: 46, gap: 10 };
const X0 = (720 - (COLS * TILE.w + (COLS - 1) * TILE.gap)) / 2;
const Y0 = 100;
const BUSY = [3, 9, 14, 20, 27];
const IDLE_COUNT = COLS * ROWS - BUSY.length;

/** When a board gets the new key: idle boards in order, boards in use afterwards. */
function turnAt(index: number) {
  const busy = BUSY.indexOf(index);
  if (busy >= 0) return 0.7 + busy * 0.035;
  const order = index - BUSY.filter((b) => b < index).length;
  return 0.44 + (order / IDLE_COUNT) * 0.2;
}

function Lock({ tone }: { tone: string }) {
  return (
    <g className={tone}>
      <rect className="lock__body" x={-7} y={-2} width={14} height={11} rx={2} />
      <path className="lock__shackle" d="M-4 -2V-6a4 4 0 0 1 8 0V-2" />
    </g>
  );
}

function Tile({ index, progress, closed }: { index: number; progress: MotionValue<number>; closed: MotionValue<number> }) {
  const t = turnAt(index);
  const busy = BUSY.includes(index);
  const renewed = useRamp(progress, t, t + 0.02);
  const old = useFall(progress, t, t + 0.02);
  const dim = useTransform(closed, [1, 0], [0.35, 1]);
  const inUse = useWindow(progress, 0.42, 0.46, t, t + 0.02);
  const x = X0 + (index % COLS) * (TILE.w + TILE.gap);
  const y = Y0 + Math.floor(index / COLS) * (TILE.h + TILE.gap);

  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g style={{ opacity: dim }}>
        <rect className="box" width={TILE.w} height={TILE.h} rx={7} />
        <motion.rect className="edge edge--good" width={TILE.w} height={TILE.h} rx={7} style={{ opacity: renewed }} />
        <g transform={`translate(${TILE.w / 2} ${TILE.h / 2 - 2})`}>
          <motion.g style={{ opacity: old }}>
            <Lock tone="lock--old" />
          </motion.g>
          <motion.g style={{ opacity: renewed }}>
            <Lock tone="lock--new" />
          </motion.g>
        </g>
      </motion.g>
      <motion.rect className="edge edge--bad" width={TILE.w} height={TILE.h} rx={7} style={{ opacity: closed }} />
      {busy && (
        <motion.g style={{ opacity: inUse }}>
          <rect className="edge edge--busy" width={TILE.w} height={TILE.h} rx={7} />
          <circle className="f-sky" cx={TILE.w - 9} cy={9} r={4} />
        </motion.g>
      )}
    </g>
  );
}

export function EncryptionKeys({ progress }: SceneProps) {
  const closed = useFall(progress, 0.36, 0.44);
  const windowFill = useTransform(progress, [0, 0.3], [0.25, 1]);
  const done = useRamp(progress, 0.88, 0.94);
  const gridBottom = Y0 + ROWS * TILE.h + (ROWS - 1) * TILE.gap;

  return (
    <Panel label="A grid of boards locked with an old key. First all boards are closed while everything is re-encrypted; then boards are re-encrypted one by one in the background, skipping boards in use, with a cutover of under a minute.">
      <Statement tone="bad" opacity={closed}>
        key change: every board closed until all of them are re-encrypted
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        re-encrypted in the background, board by board
      </Statement>

      <g transform="translate(560 36)">
        <g transform="translate(0 -4)">
          <Lock tone="lock--old" />
        </g>
        <text className="lbl lbl--dim" x={14} y={4}>
          old key
        </text>
        <g transform="translate(80 -4)">
          <Lock tone="lock--new" />
        </g>
        <text className="lbl lbl--dim" x={94} y={4}>
          new key
        </text>
      </g>

      {Array.from({ length: COLS * ROWS }, (_, i) => (
        <Tile key={i} index={i} progress={progress} closed={closed} />
      ))}

      <motion.g style={{ opacity: closed }} transform={`translate(${X0} ${gridBottom + 34})`}>
        <text className="lbl lbl--dim" y={-8}>
          maintenance window
        </text>
        <rect className="f-dim" width={420} height={12} rx={6} />
        <motion.rect className="f-coral" width={566} height={12} rx={6} style={{ scaleX: windowFill, originX: 0 }} />
        <path className="ln" d="M420 -6V18" />
        <text className="lbl lbl--bad" y={36}>
          customer access blocked for 5–8 hours
        </text>
      </motion.g>

      <motion.g style={{ opacity: useWindow(progress, 0.48, 0.54, 0.84, 0.9) }}>
        <circle className="f-sky" cx={X0 + 5} cy={gridBottom + 28} r={4} />
        <text className="lbl" x={X0 + 16} y={gridBottom + 32}>
          in use: skipped now, revisited later
        </text>
      </motion.g>
      <Chip x={X0 + 566} y={gridBottom + 16} anchor="end" text="pause switch" tone="plain" opacity={useWindow(progress, 0.46, 0.5, 0.84, 0.9)} />

      <motion.g style={{ opacity: useRamp(progress, 0.7, 0.76) }} transform={`translate(360 ${gridBottom + 60})`}>
        <text className="lbl lbl--dim lbl--mid" y={0}>
          access blocked during a key change
        </text>
        <text className="big lbl--bad" x={-36} y={52} textAnchor="end">
          5–8 h
        </text>
        <path className="ln ln--bad ln--strong" d="M-162 38H-30" />
        <path className="ln" d="M-12 38H22M16 33L22 38L16 43" />
        <motion.text className="big lbl--good" x={44} y={52} style={{ opacity: done }}>
          {"< 1 min"}
        </motion.text>
      </motion.g>
      <Chip x={360} y={gridBottom + 136} anchor="middle" text="organisations with up to ~400K boards" tone="plain" opacity={done} />
    </Panel>
  );
}
