import { motion, type MotionValue } from "motion/react";
import { Chip, Counter, Panel, Statement, useFall, useRamp, type SceneProps } from "./kit";

const COLS = 16;
const TOTAL = 172;
const MOVED_ROWS = 10; // 10 full rows of 16 = the 160 applications that moved
const TILE = { size: 13, step: 17, x: 40, y: 112 };
const BOX = { x: 372, y: 96, w: 312, h: 236 };
const MANIFEST = ["{", '  "transport": "sftp",', '  "schedule": "every 10 min",', '  "steps": ["fetch", "convert", "send"]', "}"];

const tileX = (i: number) => TILE.x + (i % COLS) * TILE.step;
const tileY = (i: number) => TILE.y + Math.floor(i / COLS) * TILE.step;

function MovedRow({ row, progress }: { row: number; progress: MotionValue<number> }) {
  const t = 0.44 + (row / MOVED_ROWS) * 0.2;
  const opacity = useRamp(progress, t, t + 0.02);
  return (
    <motion.g style={{ opacity }}>
      {Array.from({ length: COLS }, (_, c) => (
        <rect key={c} className="f-teal" x={tileX(c)} y={tileY(row * COLS)} width={TILE.size} height={TILE.size} rx={3} />
      ))}
    </motion.g>
  );
}

export function KonturPlatform({ progress }: SceneProps) {
  const separate = useFall(progress, 0.36, 0.42);
  const platform = useRamp(progress, 0.4, 0.46);
  const lastRowY = tileY(TOTAL - 1) + TILE.size;

  return (
    <Panel label="A grid of 172 customer-specific applications. A shared platform appears, 160 of them move onto it row by row, and a new integration becomes a manifest instead of a deployment.">
      <Statement tone="bad" opacity={separate}>
        172 integrations, each its own application to deploy
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        one configurable platform; an integration is a manifest
      </Statement>
      <Counter label="separate applications" before="172" after="12" progress={progress} at={0.62} />

      {Array.from({ length: TOTAL }, (_, i) => (
        <rect key={i} className="app" x={tileX(i)} y={tileY(i)} width={TILE.size} height={TILE.size} rx={3} />
      ))}
      {Array.from({ length: MOVED_ROWS }, (_, row) => (
        <MovedRow key={row} row={row} progress={progress} />
      ))}
      <motion.text className="lbl lbl--good" x={TILE.x} y={lastRowY + 22} style={{ opacity: useRamp(progress, 0.66, 0.72) }}>
        160 of 172 moved to the platform
      </motion.text>

      <motion.g style={{ opacity: platform }}>
        <rect className="box" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={12} />
        <rect className="edge edge--good" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={12} />
        <text className="ttl" x={BOX.x + 16} y={BOX.y + 28}>
          shared integration platform
        </text>
        <text className="lbl lbl--dim" x={BOX.x + 16} y={BOX.y + 54}>
          integration manifest
        </text>
        {MANIFEST.map((line, i) => (
          <text key={i} className="lbl code" x={BOX.x + 16} y={BOX.y + 76 + i * 18}>
            {line}
          </text>
        ))}
        <text className="lbl lbl--dim" x={BOX.x + 16} y={BOX.y + 184}>
          one transport layer
        </text>
        {["FTP", "SFTP", "email"].map((name, i) => (
          <Chip key={name} x={BOX.x + 16 + i * 74} y={BOX.y + 194} text={name} tone="plain" />
        ))}
      </motion.g>

      <Chip x={36} y={452} text="new integration = a manifest, no dedicated deployment" opacity={useRamp(progress, 0.8, 0.86)} />
      <motion.text className="lbl lbl--dim" x={36} y={496} style={{ opacity: useRamp(progress, 0.84, 0.9) }}>
        set up by implementation managers, not engineers
      </motion.text>
    </Panel>
  );
}
