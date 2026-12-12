import { site } from "./site.config";
import { pageInfo, publicPages, pages } from "./routes";
export { pages, publicPages };
export function metadata(path = "/", siteUrl = site.url) {
  const info = pageInfo(path);
  const title = info
    ? `${info.title} | ${site.name}`
    : `${site.name} — ${site.tagline}`;
  const description = info?.description || site.description;
  const privatePage = info
    ? ["auth", "account", "error"].includes(info.group) ||
      (info.group === "business" &&
        (site.backend === "dflow" ||
          site.id === "console" ||
          ["/account", "/checkout", "/workspace"].includes(path)))
    : path !== "/";
  const canonical = new URL(path.slice(1), siteUrl.replace(/\/$/, "") + "/").href;
  const image = new URL("og.png", siteUrl.replace(/\/$/, "") + "/").href;
  return { title, description, canonical, image, index: !privatePage };
}
export function nextMetadata(path = "/") {
  const m = metadata(path);
  return {
    metadataBase: new URL(site.url),
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical },
    robots: { index: m.index, follow: true },
    openGraph: {
      title: m.title,
      description: m.description,
      url: m.canonical,
      siteName: site.name,
      type: "website" as const,
      locale: "en_US",
      images: [
        {
          url: m.image,
          width: 1200,
          height: 630,
          alt: `${site.name} template by Uivaro`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: m.title,
      description: m.description,
      images: [m.image],
    },
    icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
  };
}
export function schema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
    publisher: {
      "@type": "Organization",
      name: "Uivaro",
      url: "https://uivaro.manikanta.net",
    },
  };
}
