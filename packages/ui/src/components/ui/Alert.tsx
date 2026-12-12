"use client";
import type { ReactNode } from "react";
export function Alert({
  title,
  children,
  severity = "info",
}: {
  title: string;
  children: ReactNode;
  severity?: "info" | "warning" | "error";
}) {
  return (
    <div
      className="ux-alert"
      data-severity={severity}
      role={severity === "error" ? "alert" : "status"}
    >
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  );
}
