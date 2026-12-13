"use client";
import { useState } from "react";
export function MetricChart({
  title,
  values,
}: {
  title: string;
  values: { label: string; value: number }[];
}) {
  const [selected, setSelected] = useState(0);
  const max = Math.max(1, ...values.map((v) => v.value));
  const point = values[selected] || values[0];
  return (
    <figure className="ux-plot">
      <figcaption>{title}</figcaption>
      {point ? (
        <>
          <strong aria-live="polite">
            {point.label} · {point.value}
          </strong>
          <div>
            {values.map(({ label, value }, i) => (
              <button
                type="button"
                key={label}
                aria-label={label + ", " + value}
                aria-pressed={point === values[i]}
                onClick={() => setSelected(i)}
              >
                <span
                  style={{ height: Math.max(2, (100 * value) / max) + "%" }}
                />
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>No data for this period.</p>
      )}
    </figure>
  );
}
