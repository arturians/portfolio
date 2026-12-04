import { motion, useTransform, type MotionValue } from "motion/react";

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const FRAME = { w: 250, h: 170 };

type Item = {
  id: string;
  shape: "note" | "dot" | "text";
  dx: number;
  dy: number;
  w: number;
  h: number;
  /** How far the item trails behind while the frame moves (beat 1). */
  lag: number;
  /** Where it wrongly settles relative to its true place (beat 1). */
  err: number;
};

const ITEMS: Item[] = [
  { id: "note", shape: "note", dx: 22, dy: 30, w: 56, h: 56, lag: -62, err: -16 },
  { id: "dot", shape: "dot", dx: 158, dy: 26, w: 52, h: 52, lag: -44, err: 14 },
  { id: "text", shape: "text", dx: 92, dy: 112, w: 80, h: 30, lag: -70, err: -10 },
];

function Shape({ item, ghost = false }: { item: Item; ghost?: boolean }) {
  const cls = ghost ? "pos-ghost" : `pos-item pos-item--${item.shape}`;
  if (item.shape === "dot") {
    return <circle className={cls} cx={item.w / 2} cy={item.h / 2} r={item.w / 2} />;
  }
  if (item.shape === "text" && !ghost) {
    return (
      <g className={cls}>
        <rect width={item.w} height={7} rx={3.5} />
        <rect y={12} width={item.w * 0.8} height={7} rx={3.5} />
        <rect y={24} width={item.w * 0.55} height={7} rx={3.5} />
      </g>
    );
  }
  return <rect className={cls} width={item.w} height={item.h} rx={item.shape === "note" ? 6 : 4} />;
}

/** Dimension line from the frame's corner to the item's corner: across by dx, down by dy. */
function Tether({ item, index, progress }: { item: Item; index: number; progress: MotionValue<number> }) {
  const start = 0.42 + index * 0.025;
  const drawn = useTransform(progress, [start, start + 0.1], [0, 1]);
  const opacity = useTransform(progress, [start, start + 0.02], [0, 1]);
  return <motion.path className="pos-tether" d={`M0 0H${item.dx}V${item.dy}`} style={{ pathLength: drawn, opacity }} />;
}

function Child({ item, progress, frameX, frameY }: { item: Item; progress: MotionValue<number>; frameX: MotionValue<number>; frameY: MotionValue<number> }) {
  // Offset from the item's true place inside the frame: trails, settles wrong, then snaps back.
  const drift = useTransform(progress, [0.08, 0.17, 0.3, 0.36, 0.44], [0, item.lag, item.err, item.err, 0], { ease });
  const absolute = useTransform([frameX, frameY, drift], ([fx, fy, d]: number[]) => `x ${Math.round(fx + item.dx + d)}  y ${Math.round(fy + item.dy)}`);
  const absoluteOpacity = useTransform(progress, [0.4, 0.47], [1, 0]);
  const relativeOpacity = useTransform(progress, [0.46, 0.53], [0, 1]);
  const ghostOpacity = useTransform(progress, [0.24, 0.3, 0.36, 0.44], [0, 1, 1, 0]);
  const labelY = item.h + 15;

  return (
    <>
      <motion.g style={{ opacity: ghostOpacity }}>
        <g transform={`translate(${item.dx} ${item.dy})`}>
          <Shape item={item} ghost />
        </g>
      </motion.g>
      <motion.g style={{ x: drift }}>
        <g transform={`translate(${item.dx} ${item.dy})`}>
          <Shape item={item} />
          <motion.text className="pos-label" x={item.w / 2} y={labelY} style={{ opacity: absoluteOpacity }}>
            {absolute}
          </motion.text>
          <motion.text className="pos-label pos-label--rel" x={item.w / 2} y={labelY} style={{ opacity: relativeOpacity }}>
            {`+${item.dx}, +${item.dy}`}
          </motion.text>
        </g>
      </motion.g>
    </>
  );
}

type Container = { id: string; name: string; old: [string, string] };

// The containers that existed before, each with its own way of storing where a child sits.
const CONTAINERS: Container[] = [
  { id: "frame", name: "Frame", old: ["x, y", "relative to canvas"] },
  { id: "grid", name: "Grid", old: ["row, column,", "position"] },
  { id: "kanban", name: "Kanban", old: ["column, subcolumn,", "swimlane, order"] },
  { id: "storymap", name: "Story map", old: ["order, swimlane,", "type"] },
];

const STRIP = { x: 28, y: 404, w: 157, h: 92, gap: 12 };

function ContainerIcon({ id }: { id: string }) {
  switch (id) {
    case "frame":
      return (
        <>
          <rect width={30} height={24} rx={3} />
          <rect className="pos-icon__solid" x={6} y={7} width={8} height={8} rx={1.5} />
        </>
      );
    case "grid":
      return (
        <>
          <rect width={30} height={24} rx={3} />
          <path d="M15 0V24M0 12H30" />
          <rect className="pos-icon__solid" x={17} y={2} width={11} height={8} rx={1.5} />
        </>
      );
    case "kanban":
      return (
        <>
          {[0, 11, 22].map((x) => (
            <rect key={x} x={x} width={8} height={24} rx={2} />
          ))}
          {[
            [1.5, 2],
            [12.5, 2],
            [12.5, 8],
            [23.5, 2],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} className="pos-icon__solid" x={x} y={y} width={5} height={4} rx={1} />
          ))}
        </>
      );
    default:
      return (
        <>
          {[0, 11, 22].map((x) => (
            <rect key={x} className="pos-icon__solid" x={x} width={8} height={5} rx={1} />
          ))}
          {[
            [0, 9],
            [0, 17],
            [11, 9],
            [22, 9],
            [22, 17],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={8} height={5} rx={1} />
          ))}
        </>
      );
  }
}

function ContainerCard({ container, index, progress }: { container: Container; index: number; progress: MotionValue<number> }) {
  const t = 0.38 + index * 0.02;
  const oldOpacity = useTransform(progress, [t, t + 0.05], [1, 0]);
  const newOpacity = useTransform(progress, [t + 0.06, t + 0.12], [0, 1]);

  return (
    <g transform={`translate(${STRIP.x + index * (STRIP.w + STRIP.gap)} ${STRIP.y})`}>
      <rect className="pos-card" width={STRIP.w} height={STRIP.h} rx={10} />
      <motion.rect className="pos-card__edge pos-card__edge--old" width={STRIP.w} height={STRIP.h} rx={10} style={{ opacity: oldOpacity }} />
      <motion.rect className="pos-card__edge pos-card__edge--new" width={STRIP.w} height={STRIP.h} rx={10} style={{ opacity: newOpacity }} />
      <g className="pos-icon" transform="translate(12 12)">
        <ContainerIcon id={container.id} />
      </g>
      <text className="pos-card__name" x={52} y={29}>
        {container.name}
      </text>
      <motion.g className="pos-card__line pos-card__line--old" style={{ opacity: oldOpacity }}>
        <text x={12} y={60}>
          {container.old[0]}
        </text>
        <text x={12} y={76}>
          {container.old[1]}
        </text>
      </motion.g>
      <motion.g className="pos-card__line pos-card__line--new" style={{ opacity: newOpacity }}>
        <text x={12} y={60}>
          parent
        </text>
        <text x={12} y={76}>
          + position within it
        </text>
      </motion.g>
    </g>
  );
}

/** Bottom strip: four containers, four formats, then the same model on every card. */
function ContainerStrip({ progress }: { progress: MotionValue<number> }) {
  const oldTitle = useTransform(progress, [0.38, 0.43], [1, 0]);
  const newTitle = useTransform(progress, [0.46, 0.52], [0, 1]);
  return (
    <g>
      <motion.text className="pos-strip__title pos-strip__title--old" x={STRIP.x} y={STRIP.y - 14} style={{ opacity: oldTitle }}>
        four containers · four position formats · plus a canvas x, y on every item
      </motion.text>
      <motion.text className="pos-strip__title pos-strip__title--new" x={STRIP.x} y={STRIP.y - 14} style={{ opacity: newTitle }}>
        one model for every container
      </motion.text>
      {CONTAINERS.map((container, i) => (
        <ContainerCard key={container.id} container={container} index={i} progress={progress} />
      ))}
    </g>
  );
}

export function Positioning({ progress }: { progress: MotionValue<number> }) {
  // Beat 1: frame shifts right and its children fall out of step.
  // Beat 3: frame glides diagonally and the children ride along.
  const frameX = useTransform(progress, [0.08, 0.26, 0.7, 0.94], [70, 210, 210, 410], { ease });
  const frameY = useTransform(progress, [0.7, 0.94], [92, 140], { ease });
  const frameLabel = useTransform([frameX, frameY], ([x, y]: number[]) => `frame   x ${Math.round(x)}  y ${Math.round(y)}`);

  const driftNote = useTransform(progress, [0.26, 0.31, 0.36, 0.43], [0, 1, 1, 0]);
  const validated = useTransform(progress, [0.55, 0.62], [0, 1]);
  const manyWrites = useTransform(progress, [0.6, 0.66], [1, 0]);
  const oneWrite = useTransform(progress, [0.64, 0.7], [0, 1]);

  return (
    <svg className="art" viewBox="0 0 720 520" role="img" aria-label="A frame with three items moves across a canvas; with parent-relative positions the items move with it. Below, four container types switch from four different position formats to one shared model.">
      <defs>
        <pattern id="pos-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="pos-grid-dot" />
        </pattern>
      </defs>
      <rect className="art__panel" width="720" height="520" rx="18" />
      <rect width="720" height="520" rx="18" fill="url(#pos-grid)" />

      <g className="pos-origin" transform="translate(28 30)">
        <path d="M0 -7V7M-7 0H7" />
        <text x={12} y={4}>0, 0</text>
      </g>

      <g transform="translate(692 40)" textAnchor="end">
        <text className="pos-counter__label">updates per move</text>
        <motion.text className="pos-counter pos-counter--bad" y={46} style={{ opacity: manyWrites }}>
          4
        </motion.text>
        <motion.text className="pos-counter pos-counter--good" y={46} style={{ opacity: oneWrite }}>
          1
        </motion.text>
      </g>

      <motion.g style={{ x: frameX, y: frameY }}>
        <rect className="pos-frame" width={FRAME.w} height={FRAME.h} rx={10} />
        <motion.text className="pos-label pos-label--frame" x={0} y={-12}>
          {frameLabel}
        </motion.text>
        <circle className="pos-anchor" r={3.5} />

        {ITEMS.map((item, i) => (
          <Tether key={item.id} item={item} index={i} progress={progress} />
        ))}
        {ITEMS.map((item) => (
          <Child key={item.id} item={item} progress={progress} frameX={frameX} frameY={frameY} />
        ))}

        <motion.text className="pos-note pos-note--bad" x={FRAME.w} y={FRAME.h + 22} textAnchor="end" style={{ opacity: driftNote }}>
          children out of place
        </motion.text>
        <motion.g style={{ opacity: validated }} transform={`translate(${FRAME.w - 132} ${FRAME.h + 8})`}>
          <rect className="pos-badge" width={132} height={24} rx={12} />
          <text className="pos-badge__text" x={66} y={16} textAnchor="middle">
            ✓ links validated
          </text>
        </motion.g>
      </motion.g>

      <ContainerStrip progress={progress} />
    </svg>
  );
}
