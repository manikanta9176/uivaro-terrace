"use client";
import { type ReactNode } from "react";
import { MotionConfig } from "motion/react";

export function Shell({
  children,
  theme,
}: {
  children: ReactNode;
  theme: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={`uv ${theme}`}>
        <a className="uv-skip" href="#main">
          Skip to content
        </a>
        {children}
      </div>
    </MotionConfig>
  );
}
