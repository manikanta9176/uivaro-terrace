"use client";

export function Footer({
  brand,
  links = [],
}: {
  brand: string;
  links?: { title: string; route: string }[];
}) {
  return (
    <footer className="uv-footer">
      <a href="#/home" className="uv-brand">
        {brand}
      </a>
      <div>
        {links.map((l) => (
          <a key={l.route} href={`#/${l.route}`}>
            {l.title}
          </a>
        ))}
      </div>
      <p>
        © {new Date().getFullYear()} {brand}. An illustrative Uivaro template.
      </p>
    </footer>
  );
}
