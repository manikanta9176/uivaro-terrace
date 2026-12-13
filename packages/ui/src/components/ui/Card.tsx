import type { ReactNode } from "react";
export function Card({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <article className="ux-card">
      <h3>{title}</h3>
      {children}
      {footer && <footer>{footer}</footer>}
    </article>
  );
}
