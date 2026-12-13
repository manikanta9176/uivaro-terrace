"use client";
import { useState, useRef, type ReactNode } from "react";
export function Form({
  children,
  submitLabel,
  save,
  success,
}: {
  children: ReactNode;
  submitLabel: string;
  save: (data: FormData) => Promise<void>;
  success: string;
}) {
  const [state, setState] = useState<"idle" | "saving" | "done" | "failed">(
    "idle",
  );
  const saving = useRef(false);
  return (
    <form
      aria-busy={state === "saving"}
      onChange={() => {
        if (!saving.current) setState("idle");
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (saving.current) return;
        saving.current = true;
        const data = new FormData(e.currentTarget);
        setState("saving");
        try {
          await save(data);
          setState("done");
        } catch {
          setState("failed");
        } finally {
          saving.current = false;
        }
      }}
    >
      <fieldset className="ux-form-fields" disabled={state === "saving"}>
        {children}
      </fieldset>
      <button type="submit" className="ux-btn" disabled={state === "saving"}>
        {state === "saving" ? "Saving…" : submitLabel}
      </button>
      {state === "done" && <p role="status">{success}</p>}
      {state === "failed" && (
        <p role="alert">Unable to save. Check your connection and try again.</p>
      )}
    </form>
  );
}
