"use client";
import { useId, useState } from "react";
export function NavigationMenu({
  label,
  links,
}: {
  label: string;
  links: { label: string; href: string }[];
}) {
  const [open, setOpen] = useState(false),
    id = useId();
  return (
    <nav className="ux-nav" aria-label={label}>
      <strong>{label}</strong>
      <button
        type="button"
        className="ux-btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <div id={id} data-open={open}>
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
