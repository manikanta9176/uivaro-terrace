"use client";
export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <label className="ux-label">
      {label}
      <progress max={100} value={Math.max(0, Math.min(100, value))} />
    </label>
  );
}
