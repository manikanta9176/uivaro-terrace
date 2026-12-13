"use client";
import { useState } from "react";
export function Notifications({
  items,
}: {
  items: { id: string; title: string; href: string }[];
}) {
  const [read, setRead] = useState<string[]>([]);
  const [onlyUnread, filter] = useState(false);
  const visible = items.filter((i) => !onlyUnread || !read.includes(i.id));
  return (
    <section>
      <div className="ux-row">
        <h3>Notifications</h3>
        <button
          type="button"
          className="ux-btn"
          aria-pressed={onlyUnread}
          onClick={() => filter(!onlyUnread)}
        >
          Unread only
        </button>
      </div>
      {visible.map((i) => (
        <div className="ux-inbox" key={i.id}>
          <a href={i.href}>{i.title}</a>
          <button
            type="button"
            className="ux-btn"
            onClick={() =>
              setRead((v) =>
                v.includes(i.id) ? v.filter((id) => id !== i.id) : [...v, i.id],
              )
            }
          >
            {read.includes(i.id) ? "Mark unread" : "Mark read"}
          </button>
        </div>
      ))}
      {!visible.length && <p role="status">You’re all caught up.</p>}
    </section>
  );
}
