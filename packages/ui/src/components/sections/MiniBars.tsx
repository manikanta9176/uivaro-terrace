"use client";

export function MiniBars({
  values,
  className = "",
}: {
  values: number[];
  className?: string;
}) {
  return (
    <span className={`in-minibars ${className}`} aria-hidden="true">
      {values.map((v, i) => (
        <i key={i} style={{ height: `${Math.max(8, v)}%` }} />
      ))}
    </span>
  );
}
