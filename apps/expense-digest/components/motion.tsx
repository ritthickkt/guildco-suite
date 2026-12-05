"use client";

// The app's motion vocabulary. One authored moment (the Overview tallying up) plus quiet continuity.
// Everything respects the OS "reduce motion" setting via <MotionProvider>.

import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";
import { aud } from "@/lib/format";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE_OUT_EXPO }}>
      {children}
    </MotionConfig>
  );
}

/**
 * A money figure that counts from its previous value to the new one when the month changes.
 * First paint shows the real value (no count from zero), so the number is never wrong on screen.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => aud(Math.round(v)));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 0.7, ease: EASE_OUT_EXPO });
    return () => controls.stop();
  }, [mv, value, reduce]);

  return <motion.span className={className}>{text}</motion.span>;
}

/**
 * Grows from its start edge on first paint, then eases between sizes on later changes.
 * Size is set by the caller (width/height in %); this only adds the entrance.
 */
export function Grow({
  axis,
  index = 0,
  className,
  style,
}: {
  axis: "x" | "y";
  index?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const scale = axis === "x" ? "scaleX" : "scaleY";
  return (
    <motion.div
      className={`${className ?? ""} [transition:width_500ms_var(--ease-out-expo),height_500ms_var(--ease-out-expo),background-color_150ms_ease-out,box-shadow_200ms_ease-out]`}
      style={{ ...style, transformOrigin: axis === "x" ? "left center" : "center bottom" }}
      initial={{ [scale]: 0 }}
      animate={{ [scale]: 1 }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.035, 0.28), ease: EASE_OUT_EXPO }}
    />
  );
}

/** Opens and closes a panel by height, so content below moves instead of jumping. */
export function Expand({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1, transition: { duration: 0.32, ease: EASE_OUT_EXPO } }}
          exit={{ height: 0, opacity: 0, transition: { duration: 0.2, ease: EASE_OUT_EXPO } }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A result that arrives after an action: eases in from a few pixels below, sharpening as it lands. */
export function Arrive({ id, children }: { id: string | number; children: React.ReactNode }) {
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
