import type { ComponentProps } from "react";
import { Choice } from "./Choice";
export function Select({
  label,
  choices,
  ...props
}: Omit<ComponentProps<typeof Choice>, "children"> & {
  label: string;
  choices: readonly string[];
}) {
  return (
    <label className="ref-field">
      {label}
      <Choice aria-label={label} {...props}>
        {choices.map((choice) => (
          <option key={choice}>{choice}</option>
        ))}
      </Choice>
    </label>
  );
}
