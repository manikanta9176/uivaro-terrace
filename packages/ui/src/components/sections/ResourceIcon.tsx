"use client";
import { Glyph } from "../../icons";

export function ResourceIcon({
  database = false,
  provider,
  name,
}: {
  database?: boolean;
  provider?: string;
  name?: string;
}) {
  return (
    <span
      className={`in-resource-icon ${database ? "database " + provider : name?.includes("worker") ? "worker" : "application"}`}
    >
      <Glyph
        name={
          database ? "database" : name?.includes("worker") ? "activity" : "code"
        }
        size={21}
      />
    </span>
  );
}
