"use client";

export function age(value: string) {
  const min = Math.max(
    0,
    Math.round((Date.now() - new Date(value).getTime()) / 60000),
  );
  return min < 1
    ? "Just now"
    : min < 60
      ? `${min}m ago`
      : min < 1440
        ? `${Math.round(min / 60)}h ago`
        : `${Math.round(min / 1440)}d ago`;
}
