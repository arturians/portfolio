import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Counter, Panel, Statement, ease, useFall, useRamp, type SceneProps } from "./kit";

const ROWS = [110, 190, 270, 350];
const WIDGETS = ["sticker", "shape", "text", "image"];
const CONSUMERS = ["backup", "version history", "templates", "API"];
const CARD = { x: 228, y: 112, w: 264, h: 236 };
const HUB_Y = CARD.y + CARD.h / 2;
const CODE = ["{", '  "type": "sticker",', '  "text": "Ship it",', '  "style": { "color": "violet" },', '  "position": { "x": 22, "y": 30 }', "}"];

function Glyph({ kind }: { kind: string }) {
  switch (kind) {
    case "sticker":
      return <rect className="f-violet" x={-18} y={-18} width={36} height={36} rx={5} />;
    case "shape":
      return <circle className="f-sky" r={18} />;
    case "text":
      return (
        <g className="f-ink">
          <rect x={-18} y={-12} width={36} height={6} rx={3} />
          <rect x={-18} y={-3} width={28} height={6} rx={3} />
          <rect x={-18} y={6} width={20} height={6} rx={3} />
        </g>
      );
    default:
      return (
        <>
          <rect className="box" x={-20} y={-16} width={40} height={32} rx={4} />
          <path className="f-teal" d="M-15 11L-6 -3L1 6L6 1L15 11Z" />
        </>
      );
  }
}

function CodeLine({ text, index, progress }: { text: string; index: number; progress: MotionValue<number> }) {
  const opacity = useRamp(progress, 0.46 + index * 0.025, 0.49 + index * 0.025);
  return (
    <motion.text className="lbl code" x={CARD.x + 16} y={CARD.y + 58 + index * 20} style={{ opacity }}>
      {text}
    </motion.text>
  );
}

export function JsonContract({ progress }: SceneProps) {
  const tangle = useFall(progress, 0.36, 0.42);
  const card = useRamp(progress, 0.4, 0.46);
  const wires = useRamp(progress, 0.44, 0.56);
  const lane = useRamp(progress, 0.66, 0.7);
  const validX = useTransform(progress, [0.69, 0.95], [150, 610]);
  const invalidX = useTransform(progress, [0.74, 0.88], [150, 316]);
  const rejected = useRamp(progress, 0.88, 0.92);

  return (
    <Panel label="Four widget types and four consumers: first every consumer converts every widget itself, then all of them share one validated JSON document per widget.">
      <Statement tone="bad" opacity={tangle}>
        every consumer converts every widget its own way
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        one validated JSON document per widget
      </Statement>
      <Counter label="conversion paths" before="16" after="8" progress={progress} at={0.42} />

      <motion.g style={{ opacity: tangle }}>
        {ROWS.flatMap((from) => ROWS.map((to) => <path key={`${from}-${to}`} className="ln ln--bad ln--thin" d={`M96 ${from}L578 ${to}`} />))}
      </motion.g>

      {ROWS.map((y) => (
        <motion.path key={`in-${y}`} className="ln ln--good" d={`M96 ${y}L${CARD.x} ${HUB_Y}`} style={{ pathLength: wires, opacity: wires }} />
      ))}
      {ROWS.map((y) => (
        <motion.path key={`out-${y}`} className="ln ln--good" d={`M${CARD.x + CARD.w} ${HUB_Y}L578 ${y}`} style={{ pathLength: wires, opacity: wires }} />
      ))}

      {WIDGETS.map((kind, i) => (
        <g key={kind} transform={`translate(66 ${ROWS[i]})`}>
          <Glyph kind={kind} />
          <text className="lbl lbl--dim lbl--mid" y={36}>
            {kind}
          </text>
        </g>
      ))}
      {CONSUMERS.map((name, i) => (
        <g key={name} transform={`translate(578 ${ROWS[i] - 17})`}>
          <rect className="box" width={114} height={34} rx={8} />
          <text className="lbl lbl--mid" x={57} y={21}>
            {name}
          </text>
        </g>
      ))}

      <motion.g style={{ opacity: card }}>
        <rect className="box" x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={12} />
        <rect className="edge edge--good" x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={12} />
        <text className="ttl" x={CARD.x + 16} y={CARD.y + 28}>
          sticker.json
        </text>
      </motion.g>
      {CODE.map((line, i) => (
        <CodeLine key={i} text={line} index={i} progress={progress} />
      ))}
      <Chip x={CARD.x + 16} y={CARD.y + CARD.h - 40} text="✓ matches the sticker schema" opacity={useRamp(progress, 0.6, 0.65)} />

      <motion.g style={{ opacity: lane }}>
        <text className="lbl lbl--dim" x={28} y={434}>
          incoming data
        </text>
        <path className="ln ln--dash" d="M140 430H640" />
        <path className="ln ln--good" d="M360 402V458" />
        <text className="lbl lbl--good lbl--mid" x={360} y={394}>
          schema check
        </text>
        <text className="lbl lbl--dim lbl--end" x={692} y={434}>
          stored
        </text>
        <motion.g style={{ x: invalidX }}>
          <rect className="box" y={416} width={30} height={28} rx={4} />
          <rect className="edge edge--bad" y={416} width={30} height={28} rx={4} />
          <text className="lbl lbl--bad lbl--mid" x={15} y={434}>
            ✗
          </text>
        </motion.g>
        <motion.text className="lbl lbl--bad lbl--end" x={346} y={470} style={{ opacity: rejected }}>
          broken data rejected
        </motion.text>
        <motion.g style={{ x: validX }}>
          <rect className="box" y={416} width={30} height={28} rx={4} />
          <rect className="edge edge--good" y={416} width={30} height={28} rx={4} />
          <text className="lbl lbl--good lbl--mid" x={15} y={434}>
            ✓
          </text>
        </motion.g>
      </motion.g>
    </Panel>
  );
}
