"use client";
import { useState } from "react";
import { Sheet } from "./Sheet";
export function CommandMenu({
  actions,
  onClose,
}: {
  actions: { label: string; run: () => void }[];
  onClose: () => void;
}) {
  const [query, set] = useState("");
  const matches = actions.filter((a) =>
    a.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Sheet title="Find an action" side="center" onClose={onClose}>
      <label className="ux-label">
        Search actions
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div className="ux-commands">
        {matches.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => {
              onClose();
              a.run();
            }}
          >
            {a.label}
            <span aria-hidden="true">↗</span>
          </button>
        ))}
        {!matches.length && <p role="status">No matching actions.</p>}
      </div>
    </Sheet>
  );
}
