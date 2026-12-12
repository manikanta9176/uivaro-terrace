"use client";
import { useId, type ReactNode } from "react";
export function Popover({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <>
      <button type="button" className="ux-btn" popoverTarget={id}>
        {label}
      </button>
      <div id={id} popover="auto" className="ux-pop">
        {children}
      </div>
    </>
  );
}
