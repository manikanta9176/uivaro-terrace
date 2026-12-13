"use client";
import { useId, useRef, useState, useEffect } from "react";

type Action = { label: string; onSelect: () => void; disabled?: boolean };
export function DropdownMenu({
  label,
  actions,
}: {
  label: string;
  actions: Action[];
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const firstIndex = useRef(0);
  const id = useId();
  function focusAt(index: number) {
    const buttons =
      menu.current?.querySelectorAll<HTMLButtonElement>("button:enabled");
    if (buttons?.length)
      buttons[(index + buttons.length) % buttons.length].focus();
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    focusAt(firstIndex.current);
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      className="ux-menu"
      ref={wrap}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="ux-btn"
        aria-expanded={open}
        disabled={!actions.some((a) => !a.disabled)}
        aria-haspopup="menu"
        aria-controls={open ? id : undefined}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            firstIndex.current = e.key === "ArrowUp" ? -1 : 0;
            setOpen(true);
          }
        }}
        onClick={() => {
          firstIndex.current = 0;
          setOpen(!open);
        }}
      >
        {label} <span aria-hidden="true">⌄</span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          id={id}
          ref={menu}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              close();
              return;
            }
            const list = Array.from(
              e.currentTarget.querySelectorAll("button:enabled"),
            );
            const index = list.indexOf(e.target as Element);
            const next = (
              {
                ArrowUp: index - 1,
                ArrowDown: index + 1,
                Home: 0,
                End: -1,
              } as Record<string, number>
            )[e.key];
            if (next !== undefined) {
              e.preventDefault();
              focusAt(next);
            }
          }}
        >
          {actions.map((a) => (
            <button
              role="menuitem"
              key={a.label}
              type="button"
              tabIndex={-1}
              disabled={a.disabled}
              onClick={() => {
                close();
                a.onSelect();
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
