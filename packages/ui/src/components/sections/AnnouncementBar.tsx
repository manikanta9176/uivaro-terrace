"use client";
import { useState, type ReactNode } from "react";
export function AnnouncementBar({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  return visible ? (
    <aside className="ux-announcement">
      {children}
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => setVisible(false)}
      >
        ×
      </button>
    </aside>
  ) : null;
}
