import type { ReactNode } from "react";
export function Hero({
  headline,
  description,
  action,
  media,
}: {
  headline: string;
  description: string;
  action: ReactNode;
  media?: ReactNode;
}) {
  return (
    <section className="ux-hero">
      <div>
        <h3>{headline}</h3>
        <p>{description}</p>
        {action}
      </div>
      {media}
    </section>
  );
}
