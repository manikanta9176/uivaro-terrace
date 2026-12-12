"use client";
import { useId, useState, useRef, type ReactNode } from "react";
export function Tabs({
  tabs,
  label,
}: {
  tabs: { name: string; content: ReactNode }[];
  label: string;
}) {
  const [index, set] = useState(0),
    id = useId(),
    bar = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div className="ux-tabs" ref={bar} role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.name}
            type="button"
            id={id + i}
            role="tab"
            tabIndex={i === index ? 0 : -1}
            aria-selected={i === index}
            aria-controls={id + "p" + i}
            onClick={() => set(i)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: (i + 1) % tabs.length,
                  ArrowLeft: (i + tabs.length - 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                } as Record<string, number>
              )[e.key];
              if (next !== undefined) {
                e.preventDefault();
                set(next);
                (bar.current?.children[next] as HTMLElement)?.focus();
              }
            }}
          >
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <section
          key={t.name}
          hidden={i !== index}
          tabIndex={0}
          role="tabpanel"
          id={id + "p" + i}
          aria-labelledby={id + i}
        >
          {t.content}
        </section>
      ))}
    </div>
  );
}
