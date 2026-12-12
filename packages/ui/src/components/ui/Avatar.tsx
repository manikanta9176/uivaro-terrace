"use client";
export function Avatar({ name, src }: { name: string; src?: string }) {
  return src ? (
    <img className="ux-avatar" src={src} alt={name} />
  ) : (
    <span className="ux-avatar" role="img" aria-label={name}>
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
