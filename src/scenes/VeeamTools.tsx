import { motion, useTransform } from "motion/react";
import { Chip, Panel, Statement, ease, useFall, useRamp, type SceneProps } from "./kit";

const TOOL = { w: 220, h: 176, y: 150 };
// Feature rows per tool: true = also present in the other tool.
const FEATURES_A = [true, true, false, true, false];
const FEATURES_B = [true, false, true, true, false];
const WIDTHS = [150, 120, 164, 104, 136];

function Tool({ name, features }: { name: string; features: boolean[] }) {
  return (
    <>
      <rect className="box" width={TOOL.w} height={TOOL.h} rx={12} />
      <text className="ttl" x={16} y={28}>
        {name}
      </text>
      {features.map((shared, i) => (
        <rect key={i} className={shared ? "f-coral" : "f-ink"} x={16} y={48 + i * 24} width={WIDTHS[i]} height={9} rx={4.5} opacity={shared ? 0.7 : 0.55} />
      ))}
    </>
  );
}

export function VeeamTools({ progress }: SceneProps) {
  const apart = useFall(progress, 0.44, 0.54);
  const slideA = useTransform(progress, [0.38, 0.54], [60, 250], { ease });
  const slideB = useTransform(progress, [0.38, 0.54], [440, 250], { ease });
  const merged = useRamp(progress, 0.5, 0.58);
  const outputs = useRamp(progress, 0.7, 0.76);

  return (
    <Panel label="Two code-generation tools with overlapping features read the same data models. They slide together into one configurable tool that produces both outputs.">
      <Statement tone="bad" opacity={useFall(progress, 0.36, 0.42)}>
        two code generators for the same data models, doing overlapping work
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.5, 0.56)}>
        one configurable tool that covers both
      </Statement>

      <g transform="translate(316 70)">
        <rect className="box--soft" width={88} height={44} rx={6} />
        <path className="ln" d="M0 15H88M0 30H88M30 0V44M60 0V44" />
        <text className="lbl lbl--dim" x={100} y={26}>
          SQL Server data models
        </text>
      </g>

      <motion.g style={{ opacity: apart }}>
        <path className="ln" d={`M316 100L170 ${TOOL.y}M404 100L550 ${TOOL.y}`} />
        <text className="lbl lbl--bad lbl--mid" x={360} y={TOOL.y + 84}>
          duplicated
        </text>
        <path className="ln ln--bad ln--dash" d={`M300 ${TOOL.y + 80}H322M398 ${TOOL.y + 80}H420`} />
      </motion.g>
      <motion.g style={{ x: slideA, opacity: apart }}>
        <g transform={`translate(0 ${TOOL.y})`}>
          <Tool name="generator A" features={FEATURES_A} />
        </g>
      </motion.g>
      <motion.g style={{ x: slideB, opacity: apart }}>
        <g transform={`translate(0 ${TOOL.y})`}>
          <Tool name="generator B" features={FEATURES_B} />
        </g>
      </motion.g>

      <motion.g style={{ opacity: merged }}>
        <path className="ln ln--good" d={`M360 114V${TOOL.y}`} />
        <g transform={`translate(250 ${TOOL.y})`}>
          <rect className="box" width={TOOL.w} height={TOOL.h} rx={12} />
          <rect className="edge edge--good" width={TOOL.w} height={TOOL.h} rx={12} />
          <text className="ttl" x={16} y={28}>
            one generator
          </text>
          {[150, 120, 164, 104, 136].map((w, i) => (
            <rect key={i} className="f-teal" x={16} y={48 + i * 24} width={w} height={9} rx={4.5} opacity={0.8} />
          ))}
        </g>
        <g transform={`translate(500 ${TOOL.y + 20})`}>
          <text className="lbl lbl--dim" y={0}>
            configuration
          </text>
          {[true, false, true].map((on, i) => (
            <g key={i} transform={`translate(0 ${14 + i * 26})`}>
              <rect className="chip chip--plain" width={34} height={16} rx={8} />
              <circle className={on ? "f-teal" : "f-dim"} cx={on ? 25 : 9} cy={8} r={5} />
              <rect className="f-dim" x={44} y={4} width={70 - i * 12} height={8} rx={4} />
            </g>
          ))}
        </g>
      </motion.g>

      <motion.g style={{ opacity: outputs }}>
        <path className="ln ln--good" d={`M320 ${TOOL.y + TOOL.h}V${TOOL.y + TOOL.h + 36}M400 ${TOOL.y + TOOL.h}V${TOOL.y + TOOL.h + 36}`} />
        {[302, 382].map((x) => (
          <g key={x} transform={`translate(${x} ${TOOL.y + TOOL.h + 40})`}>
            <rect className="box" width={36} height={44} rx={4} />
            <path className="ln" d="M8 12H28M8 21H28M8 30H20" />
          </g>
        ))}
        <text className="lbl lbl--dim lbl--mid" x={360} y={TOOL.y + TOOL.h + 104}>
          generated code, as before
        </text>
      </motion.g>
      <Chip x={692} y={466} anchor="end" text="one tool to maintain instead of two" opacity={useRamp(progress, 0.82, 0.88)} />
    </Panel>
  );
}
