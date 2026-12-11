"use client";
import { useState, type ReactNode } from "react";
import { Icon } from "./Icon";

export function Header({
  brand,
  links,
  action,
  onAction,
}: {
  brand: string;
  links: { title: string; route: string }[];
  action?: ReactNode;
  onAction?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="uv-header">
      <a className="uv-brand" href="#/home" onClick={() => setOpen(false)}>
        {brand}
      </a>
      <nav
        className={open ? "uv-nav open" : "uv-nav"}
        aria-label="Main navigation"
      >
        {links.map((l) => (
          <a href={`#/${l.route}`} key={l.route} onClick={() => setOpen(false)}>
            {l.title}
          </a>
        ))}
      </nav>
      <div className="uv-header-actions">
        {action && (
          <button className="uv-btn uv-btn-small" onClick={onAction}>
            {action}
          </button>
        )}
        <button
          className="uv-icon-btn uv-menu"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
