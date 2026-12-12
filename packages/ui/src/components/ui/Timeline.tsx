"use client";
export function Timeline({
  entries,
}: {
  entries: { title: string; detail: string }[];
}) {
  return (
    <ol className="ux-timeline">
      {entries.map((e) => (
        <li key={e.title}>
          <b>{e.title}</b>
          <p>{e.detail}</p>
        </li>
      ))}
    </ol>
  );
}
