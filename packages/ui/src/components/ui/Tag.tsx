"use client";
import { type ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return <span className="uv-tag">{children}</span>;
}
