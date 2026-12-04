import { motion, useTransform, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, frac, lerp, useFall, useRamp, useWindow, type SceneProps } from "./kit";

const LANE_Y = 108;
const WORKER = { x: 196, y: 196, w: 324, h: 132 };
const WAIT_Y = WORKER.y + 70;
const RISE_X = WORKER.x + WORKER.w - 54;
const BUCKETS = ["due later", "due soon", "due now"];
const STORE = { x: 318, y: 356 };
const STANDBY = { x: 566, y: 208, w: 118, h: 70 };
const LOG = { x: 216, y: 150, cells: 9 };

type Kind = "ok" | "failed" | "postponed";
const TASKS = 12;
const kindOf = (i: number): Kind => (i % 3 === 1 ? "failed" : i % 3 === 2 ? "postponed" : "ok");

/**
 * A task on its way across. Most go straight through; a failed or postponed one drops into
 * the worker, waits there until it is due, then goes back up and completes.
 */
function Task({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const kind = kindOf(index);
  const dropX = kind === "failed" ? WORKER.x + 96 : WORKER.x + 40;
  const t = (p: number) => frac(p * 1.5 + index / TASKS);
  const at = (p: number): { x: number; y: number; waiting: boolean; done: boolean } => {
    const k = t(p);
    if (kind === "ok") return { x: lerp(60, 660, k), y: LANE_Y, waiting: false, done: k > 0.6 };
    if (k < 0.3) return { x: lerp(60, dropX, k / 0.3), y: LANE_Y, waiting: false, done: false };
    if (k < 0.42) return { x: dropX, y: lerp(LANE_Y, WAIT_Y, (k - 0.3) / 0.12), waiting: true, done: false };
    if (k < 0.72) return { x: lerp(dropX, RISE_X, (k - 0.42) / 0.3), y: WAIT_Y, waiting: true, done: false };
    if (k < 0.82) return { x: RISE_X, y: lerp(WAIT_Y, LANE_Y, (k - 0.72) / 0.1), waiting: false, done: true };
    return { x: lerp(RISE_X, 660, (k - 0.82) / 0.18), y: LANE_Y, waiting: false, done: true };
  };
  const x = useTransform(progress, (p) => at(p).x);
  const y = useTransform(progress, (p) => at(p).y);
  const waiting = useTransform(progress, (p) => (at(p).waiting ? 1 : 0));
  const done = useTransform(progress, (p) => (at(p).done ? 1 : 0));

  return (
    <motion.g style={{ x, y }}>
      <circle className="f-ink" r={5} />
      <motion.circle className={kind === "postponed" ? "f-sky" : "f-coral"} r={5} style={{ opacity: waiting }} />
      <motion.circle className="f-teal" r={5} style={{ opacity: done }} />
    </motion.g>
  );
}

function Cylinder({ tone }: { tone: string }) {
  return (
    <g className={tone}>
      <path d="M0 8V40a40 9 0 0 0 80 0V8" />
      <ellipse cx={40} cy={8} rx={40} ry={9} />
    </g>
  );
}

export function KonturScheduler({ progress }: SceneProps) {
  const old = useFall(progress, 0.36, 0.42);
  const next = useRamp(progress, 0.42, 0.48);
  const failover = useRamp(progress, 0.7, 0.76);
  const recover = useRamp(progress, 0.76, 0.86);
  const standbyLabel = useFall(progress, 0.84, 0.88);
  const promoted = useRamp(progress, 0.86, 0.9);

  return (
    <Panel label="Async tasks cross from left to right. Failed and postponed ones drop into a worker, wait in an index ordered by due time, and are run again when due. The worker's state moves from a database to a Kafka log, an in-memory index and snapshots, and a standby can take over.">
      <Statement tone="bad" opacity={old}>
        failed and postponed tasks wait in the worker; every one of them sits in the database
      </Statement>
      <Statement tone="good" opacity={useWindow(progress, 0.44, 0.5, 0.66, 0.7)}>
        tasks arrive on a Kafka log and wait in an in-memory index, snapshotted to storage
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.72, 0.78)}>
        if the worker is lost, a standby rebuilds the state and carries on
      </Statement>

      <text className="lbl lbl--dim" x={36} y={LANE_Y - 18}>
        async tasks
      </text>
      <text className="lbl lbl--dim lbl--end" x={692} y={LANE_Y - 18}>
        done
      </text>
      <path className="ln ln--dash" d={`M50 ${LANE_Y}H670`} />
      <g transform={`translate(36 ${WORKER.y + 34})`}>
        <circle className="f-coral" cx={5} cy={0} r={5} />
        <text className="lbl" x={18} y={4}>
          failed: retry
        </text>
        <circle className="f-sky" cx={5} cy={20} r={5} />
        <text className="lbl" x={18} y={24}>
          postponed: run later
        </text>
        <circle className="f-teal" cx={5} cy={40} r={5} />
        <text className="lbl" x={18} y={44}>
          completed
        </text>
      </g>

      <motion.g style={{ opacity: next }}>
        <text className="lbl lbl--dim lbl--end" x={LOG.x - 10} y={LOG.y + 15}>
          Kafka log
        </text>
        {Array.from({ length: LOG.cells }, (_, i) => (
          <rect key={i} className="box" x={LOG.x + i * 23} y={LOG.y} width={20} height={22} rx={3} />
        ))}
        <path className="ln ln--good" d={`M${WORKER.x + WORKER.w / 2} ${LOG.y + 22}V${WORKER.y}`} />
      </motion.g>

      <rect className="box" x={WORKER.x} y={WORKER.y} width={WORKER.w} height={WORKER.h} rx={12} />
      <motion.rect className="edge edge--bad" x={WORKER.x} y={WORKER.y} width={WORKER.w} height={WORKER.h} rx={12} style={{ opacity: old }} />
      <motion.rect className="edge edge--good" x={WORKER.x} y={WORKER.y} width={WORKER.w} height={WORKER.h} rx={12} style={{ opacity: next }} />
      <text className="ttl" x={WORKER.x + 14} y={WORKER.y + 24}>
        worker
      </text>
      <motion.text className="lbl lbl--good lbl--end" x={WORKER.x + WORKER.w - 14} y={WORKER.y + 24} style={{ opacity: next }}>
        in-memory index, ordered by due time
      </motion.text>
      {BUCKETS.map((name, i) => (
        <g key={name}>
          {i > 0 && <path className="ln ln--dash" d={`M${WORKER.x + (i * WORKER.w) / 3} ${WORKER.y + 40}V${WORKER.y + WORKER.h - 10}`} />}
          <text className="lbl lbl--dim lbl--mid" x={WORKER.x + ((i + 0.5) * WORKER.w) / 3} y={WORKER.y + WORKER.h - 14}>
            {name}
          </text>
        </g>
      ))}

      <motion.g style={{ opacity: old }}>
        <path className="ln ln--bad" d={`M${STORE.x + 28} ${WORKER.y + WORKER.h}V${STORE.y}M${STORE.x + 52} ${STORE.y}V${WORKER.y + WORKER.h}`} />
        <g transform={`translate(${STORE.x} ${STORE.y})`}>
          <Cylinder tone="store store--bad" />
        </g>
        <text className="lbl lbl--bad" x={STORE.x + 92} y={STORE.y + 22}>
          Cassandra: every task,
        </text>
        <text className="lbl lbl--bad" x={STORE.x + 92} y={STORE.y + 38}>
          every lookup
        </text>
      </motion.g>
      <motion.g style={{ opacity: next }}>
        <path className="ln ln--good" d={`M${STORE.x + 40} ${WORKER.y + WORKER.h}V${STORE.y}`} />
        <g transform={`translate(${STORE.x} ${STORE.y})`}>
          <Cylinder tone="store store--good" />
        </g>
        <text className="lbl lbl--dim lbl--end" x={STORE.x - 12} y={STORE.y + 30}>
          snapshots in object storage
        </text>
      </motion.g>

      <motion.g style={{ opacity: next }} transform={`translate(${STANDBY.x} ${STANDBY.y})`}>
        <rect className="box" width={STANDBY.w} height={STANDBY.h} rx={10} />
        <motion.rect className="edge edge--good" width={STANDBY.w} height={STANDBY.h} rx={10} style={{ opacity: promoted }} />
        <motion.text className="ttl" x={STANDBY.w / 2} y={40} textAnchor="middle" style={{ opacity: standbyLabel }}>
          standby
        </motion.text>
        <motion.text className="ttl" x={STANDBY.w / 2} y={40} textAnchor="middle" style={{ opacity: promoted }}>
          takes over
        </motion.text>
      </motion.g>
      <motion.text className="lbl lbl--bad" x={WORKER.x + 14} y={WORKER.y + 42} style={{ opacity: failover }}>
        ✗ lost
      </motion.text>
      <motion.path className="ln ln--good" d={`M${LOG.x + LOG.cells * 23} ${LOG.y + 11}H${STANDBY.x + STANDBY.w / 2}V${STANDBY.y}`} style={{ pathLength: recover, opacity: recover }} />
      <motion.text className="lbl lbl--good lbl--end" x={692} y={LOG.y + 4} style={{ opacity: recover }}>
        replay the log
      </motion.text>
      <motion.path className="ln ln--good" d={`M${STORE.x + 80} ${STORE.y + 28}H${STANDBY.x + STANDBY.w / 2}V${STANDBY.y + STANDBY.h}`} style={{ pathLength: recover, opacity: recover }} />
      <motion.text className="lbl lbl--good lbl--end" x={692} y={STORE.y + 46} style={{ opacity: recover }}>
        load the snapshot
      </motion.text>

      {Array.from({ length: TASKS }, (_, i) => (
        <Task key={i} index={i} progress={progress} />
      ))}

      <Chip x={28} y={448} text="runs < 1 s after due" opacity={useRamp(progress, 0.84, 0.88)} />
      <Chip x={360} y={448} anchor="middle" text="failover in ~1 minute" opacity={useRamp(progress, 0.88, 0.92)} />
      <Chip x={692} y={448} anchor="end" text="millions of queued tasks" opacity={useRamp(progress, 0.92, 0.96)} />
    </Panel>
  );
}
