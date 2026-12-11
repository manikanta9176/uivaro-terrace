"use client";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

export function Story({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1.06]);
  const rotateX = useTransform(scrollYProgress, [0, 0.65, 1], [12, 0, -3]);
  const y = useTransform(scrollYProgress, [0, 1], [50, -40]);
  return (
    <div
      ref={ref}
      className={`uv-story ${className} ${reduce ? "uv-static" : ""}`}
    >
      <div className="uv-story-sticky">
        <motion.div
          className="uv-story-stage"
          style={reduce ? {} : { scale, rotateX, y }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
