"use client";
import { statusTone } from "../../data/statusTone";

export function Status({ value }: { value: string }) {
  return (
    <span className={`in-status ${statusTone(value)}`}>
      <i />
      {value.replaceAll("_", " ")}
    </span>
  );
}
