"use client";
import { useId, useState, type ReactNode } from "react";
export function Tooltip({ label, tip }: { label: ReactNode; tip: string }) {
  const id = useId(),
    [open, set] = useState(false);
  return (
    <span
      className="ux-tool"
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
    >
      <button
        type="button"
        className="ux-btn"
        aria-describedby={open ? id : undefined}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        onClick={() => set(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        {label}
      </button>
      {open && (
        <span role="tooltip" id={id}>
          {tip}
        </span>
      )}
    </span>
  );
}
