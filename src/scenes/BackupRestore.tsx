import { motion, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, chipWidth, useFall, useRamp, type SceneProps } from "./kit";

const BOARD = { w: 220, h: 190, y: 96 };
const STEPS = ["1 containers", "2 items", "3 connectors", "4 files"];
const STEP_AT = [0.44, 0.49, 0.56, 0.61];
const VERSIONS = 40;

type Parts = { frame?: MotionValue<number>; items?: MotionValue<number>; link?: MotionValue<number>; files?: MotionValue<number> };

/** The same small board, used as the original and as the restored copy. */
function Board({ x, title, parts }: { x: number; title: string; parts?: Parts }) {
  return (
    <g transform={`translate(${x} ${BOARD.y})`}>
      <text className="lbl lbl--dim" y={-10}>
        {title}
      </text>
      <rect className="box" width={BOARD.w} height={BOARD.h} rx={12} />
      <motion.rect className="box--soft" x={16} y={18} width={124} height={100} rx={8} style={{ opacity: parts?.frame }} />
      <motion.g style={{ opacity: parts?.items }}>
        <rect className="f-violet" x={30} y={38} width={34} height={34} rx={5} />
        <circle className="f-sky" cx={104} cy={82} r={16} />
      </motion.g>
      <motion.path className="ln ln--strong" d="M64 58L90 74" style={{ opacity: parts?.link }} />
      <motion.g style={{ opacity: parts?.files }}>
        <rect className="box" x={154} y={112} width={50} height={40} rx={4} />
        <path className="f-teal" d="M160 146L170 130L178 140L184 134L198 146Z" />
        <g className="f-ink">
          <rect x={154} y={30} width={50} height={6} rx={3} />
          <rect x={154} y={41} width={38} height={6} rx={3} />
        </g>
      </motion.g>
    </g>
  );
}

function Step({ index, x, progress }: { index: number; x: number; progress: MotionValue<number> }) {
  const active = useRamp(progress, STEP_AT[index], STEP_AT[index] + 0.03);
  const idle = useRamp(progress, 0.4, 0.44);
  return (
    <>
      <Chip x={x} y={318} text={STEPS[index]} tone="plain" opacity={idle} />
      <Chip x={x} y={318} text={STEPS[index]} opacity={active} />
    </>
  );
}

function VersionTick({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const t = 0.7 + (index / VERSIONS) * 0.2;
  const opacity = useRamp(progress, t, t + 0.01);
  const x = 60 + index * (600 / (VERSIONS - 1));
  return (
    <>
      <rect className="f-dim" x={x - 2} y={424} width={4} height={22} rx={2} />
      <motion.rect className="f-teal" x={x - 2} y={424} width={4} height={22} rx={2} style={{ opacity }} />
    </>
  );
}

export function BackupRestore({ progress }: SceneProps) {
  const broken = useFall(progress, 0.36, 0.42);
  const ribbon = useRamp(progress, 0.66, 0.7);
  const parts: Parts = {
    frame: useRamp(progress, STEP_AT[0], STEP_AT[0] + 0.03),
    items: useRamp(progress, STEP_AT[1], STEP_AT[1] + 0.03),
    link: useRamp(progress, STEP_AT[2], STEP_AT[2] + 0.03),
    files: useRamp(progress, STEP_AT[3], STEP_AT[3] + 0.03),
  };
  const stepsWidth = STEPS.reduce((sum, s) => sum + chipWidth(s), 0) + (STEPS.length - 1) * 10;
  let stepX = 360 - stepsWidth / 2;

  return (
    <Panel label="A board is saved into a backup file. Restored in file order it comes back broken; restored in dependency order it comes back whole. A ribbon shows forty archive format versions still loading.">
      <Statement tone="bad" opacity={broken}>
        restored in file order: items arrive before what they depend on
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        restored in dependency order
      </Statement>

      <Board x={36} title="board" />
      <path className="ln" d="M264 191H310M394 191H456" />
      <path className="ln" d="M304 186L310 191L304 196M450 186L456 191L450 196" />
      <g transform="translate(318 149)">
        <rect className="box" width={84} height={84} rx={10} />
        <path className="ln ln--dash" d="M42 8V76" />
        <rect className="f-ink" x={36} y={34} width={12} height={16} rx={3} />
        <text className="lbl lbl--dim lbl--mid" x={42} y={104}>
          backup file
        </text>
      </g>

      <Board x={464} title="restored" parts={parts} />
      <motion.g style={{ opacity: broken }} transform={`translate(464 ${BOARD.y})`}>
        <rect className="box--soft" x={16} y={18} width={124} height={100} rx={8} />
        <rect className="edge edge--bad ln--dash" x={156} y={30} width={34} height={34} rx={5} />
        <text className="lbl lbl--bad" x={146} y={82}>
          ✗ no parent
        </text>
        <path className="ln ln--bad ln--dash" d="M64 58L90 74" />
        <text className="lbl lbl--bad" x={30} y={104}>
          ✗ link to nothing
        </text>
        <text className="lbl lbl--bad" x={30} y={152}>
          ✗ file missing
        </text>
      </motion.g>

      {STEPS.map((step, i) => {
        const x = stepX;
        stepX += chipWidth(step) + 10;
        return <Step key={step} index={i} x={x} progress={progress} />;
      })}

      <motion.g style={{ opacity: ribbon }}>
        <text className="lbl lbl--good" x={28} y={404}>
          every archive format version since 2021 still restores
        </text>
        {Array.from({ length: VERSIONS }, (_, i) => (
          <VersionTick key={i} index={i} progress={progress} />
        ))}
        <text className="lbl lbl--dim" x={56} y={464}>
          v1
        </text>
        <text className="lbl lbl--dim lbl--end" x={664} y={464}>
          v40
        </text>
      </motion.g>
      <Chip x={692} y={476} anchor="end" text="very large boards: streamed and size-checked" tone="plain" opacity={useRamp(progress, 0.88, 0.93)} />
    </Panel>
  );
}
