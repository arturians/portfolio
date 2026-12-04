import { useRef, type ReactNode } from "react";
import { useMotionValue, useScroll, useSpring, type MotionValue } from "motion/react";

type Props = {
  id: string;
  /** Scroll distance the scene occupies, in viewport heights. */
  lengthVh?: number;
  /** Fixed progress 0..1: renders a still frame instead of following scroll. */
  frozen?: number;
  children: (progress: MotionValue<number>) => ReactNode;
};

export function ScrollScene({ id, lengthVh = 600, frozen, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.0005 });
  const still = useMotionValue(frozen ?? 0);
  const isFrozen = frozen !== undefined;

  return (
    <section
      ref={ref}
      id={id}
      className="scene"
      data-scene={id}
      style={{ height: isFrozen ? "100vh" : `${lengthVh}vh` }}
    >
      <div className="scene__stage">{children(isFrozen ? still : smooth)}</div>
    </section>
  );
}
