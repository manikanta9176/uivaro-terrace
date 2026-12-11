"use client";

export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="uv-page-title">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div>
  );
}
