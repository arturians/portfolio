import { motion, useTransform, type MotionValue } from "motion/react";
import { Panel, Statement, ease, frac, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const ROWS = [130, 230, 330];
const TONES = ["f-violet", "f-sky", "f-amber"];
const LANE = { x: 250, w: 220, h: 36 };
const CONSUMER = { x: 540, w: 130, h: 44 };

function Event({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const row = index % 3;
  const t = (p: number) => frac(2.5 * p + index / 9);
  const x = useTransform(progress, (p) => lerp(104, LANE.x, t(p)));
  const y = useTransform(progress, (p) => lerp(ROWS[row], ROWS[1], ease(t(p))));
  return <motion.circle className={TONES[row]} r={4.5} style={{ x, y }} />;
}

export function OzonPartition({ progress }: SceneProps) {
  const lagging = useFall(progress, 0.36, 0.42);
  const backlog = useTransform(progress, [0, 0.3], [0.35, 1]);
  const found = useRamp(progress, 0.4, 0.46);
  const idle = useWindow(progress, 0.44, 0.5, 0.68, 0.74);
  const extra = useRamp(progress, 0.42, 0.48);
  const needed = useRamp(progress, 0.7, 0.78);
  const servedX = useTransform(progress, (p) => lerp(LANE.x + LANE.w, CONSUMER.x, frac(p * 3)));

  return (
    <Panel label="Three warehouses send events into a single Kafka partition read by one consumer. Extra consumers stay idle. Scaling out would need one partition per warehouse.">
      <Statement tone="bad" opacity={lagging}>
        at peak load processing falls behind, and more consumers do not help
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.44, 0.5, 0.66, 0.7)}>
        found: every warehouse shares one partition, so one consumer does all the work
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.72, 0.78)}>
        scaling out needs one partition per warehouse
      </Statement>

      <text className="lbl lbl--dim" x={36} y={86}>
        warehouses
      </text>
      {ROWS.map((y, i) => (
        <g key={y} transform={`translate(44 ${y - 20})`}>
          <path className="box--soft" d="M0 14L26 0L52 14V40H0Z" />
          <rect className={TONES[i]} x={20} y={22} width={12} height={18} rx={2} />
        </g>
      ))}

      {[0, 2].map((i) => (
        <motion.g key={i} style={{ opacity: needed }}>
          <rect className="edge edge--good ln--dash" x={LANE.x} y={ROWS[i] - LANE.h / 2} width={LANE.w} height={LANE.h} rx={8} />
          <path className="ln ln--good ln--dash" d={`M104 ${ROWS[i]}H${LANE.x}M${LANE.x + LANE.w} ${ROWS[i]}H${CONSUMER.x}`} />
        </motion.g>
      ))}

      <text className="lbl lbl--dim" x={LANE.x} y={ROWS[1] - 28}>
        Kafka partition
      </text>
      <rect className="box" x={LANE.x} y={ROWS[1] - LANE.h / 2} width={LANE.w} height={LANE.h} rx={8} />
      <motion.rect className="edge edge--bad" x={LANE.x} y={ROWS[1] - LANE.h / 2} width={LANE.w} height={LANE.h} rx={8} style={{ opacity: found }} />
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} className={TONES[i % 3]} r={4.5} cx={LANE.x + 16 + i * 19} cy={ROWS[1]} />
      ))}
      <motion.circle className="f-ink" r={4.5} cy={ROWS[1]} style={{ x: servedX }} />

      <motion.g style={{ opacity: lagging }} transform={`translate(${LANE.x} ${ROWS[1] + 34})`}>
        <text className="lbl lbl--bad" y={0}>
          backlog
        </text>
        <g transform="translate(0 8)">
          <motion.rect className="f-coral" width={LANE.w} height={8} rx={4} style={{ scaleX: backlog, originX: 0 }} />
        </g>
      </motion.g>

      {[0, 1, 2].map((i) => {
        const active = i === 1;
        return (
          <motion.g key={i} style={{ opacity: active ? undefined : extra }} transform={`translate(${CONSUMER.x} ${ROWS[i] - CONSUMER.h / 2})`}>
            <rect className="box" width={CONSUMER.w} height={CONSUMER.h} rx={8} />
            <text className="lbl lbl--mid" x={CONSUMER.w / 2} y={active ? 27 : 20}>
              consumer
            </text>
            {!active && (
              <motion.text className="lbl lbl--bad lbl--mid" x={CONSUMER.w / 2} y={35} style={{ opacity: idle }}>
                idle
              </motion.text>
            )}
          </motion.g>
        );
      })}

      <motion.text className="lbl lbl--bad lbl--mid" x={LANE.x + LANE.w / 2} y={ROWS[1] + 46} style={{ opacity: useWindow(progress, 0.46, 0.52, 0.68, 0.74) }}>
        one partition = one ordered queue = one reader
      </motion.text>
    </Panel>
  );
}
