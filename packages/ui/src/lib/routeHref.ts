"use client";

export function routeHref(route: string) {
  const base =
    typeof window !== "undefined"
      ? location.pathname.match(/^\/previews\/[^/]+/)?.[0] || ""
      : "";
  return base + (route === "home" || !route ? "/" : "/" + route);
}
