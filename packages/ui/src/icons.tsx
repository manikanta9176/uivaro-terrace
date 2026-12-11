import type { CSSProperties } from "react";
export function Glyph({
  name = "grid",
  size = 18,
  style,
}: {
  name?: string;
  size?: number;
  style?: CSSProperties;
}) {
  const paths: Record<string, string> = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    layers: "m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5",
    code: "m8 6-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18",
    database:
      "M3 6c0-5 18-5 18 0s-18 5-18 0 M3 6v12c0 5 18 5 18 0V6 M3 12c0 5 18 5 18 0",
    terminal: "m4 5 6 7-6 7 M13 19h7",
    activity: "M2 12h4l3-8 6 16 3-8h4",
    branch:
      "M6 3v12a4 4 0 0 0 8 0V9 M14 9a4 4 0 0 0 4-4 M3 3a3 3 0 1 0 6 0 M15 3a3 3 0 1 0 6 0",
    globe:
      "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3c-5 5-5 13 0 18 M12 3c5 5 5 13 0 18",
    settings:
      "M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5 5l3 3 M16 16l3 3 M5 19l3-3 M16 8l3-3 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
    key: "M15 7a4 4 0 1 1 0 1 M12 10l-9 9v3h3v-3h3v-3",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
    plus: "M12 4v16 M4 12h16",
    chevron: "m9 5 7 7-7 7",
    down: "m5 9 7 7 7-7",
    arrow: "M4 12h16 M14 6l6 6-6 6",
    close: "m5 5 14 14 M5 19 19 5",
    check: "m4 12 5 5L20 6",
    refresh: "M20 7v5h-5 M20 12a8 8 0 1 0-2 6",
    external: "M14 3h7v7 M21 3 10 14 M10 3H3v18h18v-7",
    bell: "M6 9a6 6 0 0 1 12 0v6l2 3H4l2-3z M9 21h6",
    book: "M12 5v16 M12 5C8 2 4 2 2 4v15c4-2 7-1 10 2 3-3 6-4 10-2V4c-2-2-6-2-10 1",
    menu: "M3 5h18 M3 12h18 M3 19h18",
    play: "m6 3 15 9-15 9z",
    shield: "m12 2 9 4v7c0 5-9 9-9 9s-9-4-9-9V6z M8 12l3 3 5-6",
    copy: "M9 9h12v12H9z M5 15H3V3h12v2",
    minus: "M5 12h14",
    focus: "M3 8V3h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 3",
    users:
      "M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 22v-4a7 7 0 0 1 14 0v4 M17 2a4 4 0 0 1 0 8 M19 13a5 5 0 0 1 3 5v4",
    server: "M3 3h18v7H3z M3 14h18v7H3z M6 6h.1 M6 17h.1",
    filter: "M3 4h18l-7 8v7l-4 2V12z",
    logout: "M10 3H3v18h7 M8 12h13 M16 7l5 5-5 5",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <path d={paths[name] || paths.grid} />
    </svg>
  );
}
