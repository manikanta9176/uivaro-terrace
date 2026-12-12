"use client";
export function Skeleton({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="ux-skeleton">
      <i />
      <i />
      <i />
    </div>
  );
}
