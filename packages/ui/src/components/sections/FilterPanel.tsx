"use client";
import { useState } from "react";
export function FilterPanel({
  label,
  items,
}: {
  label: string;
  items: { title: string; href: string }[];
}) {
  const [query, setQuery] = useState("");
  const visible = items.filter((i) =>
    i.title.toLowerCase().includes(query.toLowerCase().trim()),
  );
  return (
    <div>
      <label className="ux-label">
        {label}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <ul>
        {visible.map((i) => (
          <li key={i.href}>
            <a href={i.href}>{i.title}</a>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p role="status">
          No matches.{" "}
          <button type="button" className="ux-btn" onClick={() => setQuery("")}>
            Clear search
          </button>
        </p>
      )}
    </div>
  );
}
