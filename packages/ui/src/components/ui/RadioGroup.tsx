"use client";
import { useId } from "react";
export function RadioGroup({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const group = useId();
  return (
    <fieldset className="ux-radio">
      <legend>{label}</legend>
      {choices.map((c) => (
        <label key={c}>
          <input
            type="radio"
            name={group}
            checked={c === value}
            onChange={() => onChange(c)}
          />
          {c}
        </label>
      ))}
    </fieldset>
  );
}
