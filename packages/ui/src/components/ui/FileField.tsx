"use client";
export function FileField({
  label,
  accept,
  onChange,
}: {
  label: string;
  accept?: string;
  onChange: (f: File | null) => void;
}) {
  return (
    <label className="ux-label">
      {label}
      <input
        type="file"
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}
