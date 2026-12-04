import { useId, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

export type SceneProps = { progress: MotionValue<number> };
export type Tone = "good" | "bad" | "plain";

export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const frac = (v: number) => v - Math.floor(v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 0 → 1 between `from` and `to`. */
export const useRamp = (p: MotionValue<number>, from: number, to: number) => useTransform(p, [from, to], [0, 1]);
/** 1 → 0 between `from` and `to`. */
export const useFall = (p: MotionValue<number>, from: number, to: number) => useTransform(p, [from, to], [1, 0]);
/** Visible inside a window: in over `a..b`, out over `c..d`. */
export const useWindow = (p: MotionValue<number>, a: number, b: number, c: number, d: number) => useTransform(p, [a, b, c, d], [0, 1, 1, 0]);

/** Shared 720×520 canvas with the dotted background. */
export function Panel({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <svg className="art" viewBox="0 0 720 520" role="img" aria-label={label}>
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="dots" />
        </pattern>
      </defs>
      <rect className="art__panel" width="720" height="520" rx="18" />
      <rect width="720" height="520" rx="18" fill={`url(#${id})`} />
      {children}
    </svg>
  );
}

/** One-line statement of what the picture currently shows. */
export function Statement({ tone, opacity, x = 28, y = 40, children }: { tone: Tone; opacity: MotionValue<number>; x?: number; y?: number; children: string }) {
  return (
    <motion.text className={`cap lbl lbl--${tone}`} x={x} y={y} style={{ opacity }}>
      {children}
    </motion.text>
  );
}

export const chipWidth = (text: string) => Math.round(text.length * 6.7 + 22);

export function Chip({ x, y, text, tone = "good", opacity, anchor = "start" }: { x: number; y: number; text: string; tone?: Tone; opacity?: MotionValue<number>; anchor?: "start" | "middle" | "end" }) {
  const w = chipWidth(text);
  const left = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  return (
    <motion.g style={{ opacity }}>
      <g transform={`translate(${left} ${y})`}>
        <rect className={`chip chip--${tone}`} width={w} height={24} rx={12} />
        <text className={`chip__text chip__text--${tone}`} x={w / 2} y={16} textAnchor="middle">
          {text}
        </text>
      </g>
    </motion.g>
  );
}

/** Top-right figure that swaps from a "before" value to an "after" value. */
export function Counter({ label, before, after, progress, at }: { label: string; before: string; after: string; progress: MotionValue<number>; at: number }) {
  const beforeOpacity = useFall(progress, at, at + 0.05);
  const afterOpacity = useRamp(progress, at + 0.05, at + 0.1);
  return (
    <g transform="translate(692 40)" textAnchor="end">
      <text className="lbl lbl--dim">{label}</text>
      <motion.text className="big lbl--bad" y={44} style={{ opacity: beforeOpacity }}>
        {before}
      </motion.text>
      <motion.text className="big lbl--good" y={44} style={{ opacity: afterOpacity }}>
        {after}
      </motion.text>
    </g>
  );
}
