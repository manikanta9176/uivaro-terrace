"use client";

export const statusTone = (s: string) =>
  ["ready", "running", "healthy", "active", "succeeded", "success"].includes(s)
    ? "good"
    : ["failed", "error", "outage"].includes(s)
      ? "bad"
      : [
            "building",
            "deploying",
            "queued",
            "staged",
            "pending",
            "awaiting_decision",
          ].includes(s)
        ? "pending"
        : "quiet";
