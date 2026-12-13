"use client";
import {
  Component,
  useMemo,
  useState,
  useEffect,
  type ComponentType,
  type ReactNode,
  type MouseEvent,
} from "react";
import Reference from "./Reference";
import OriginalTemplate from "./Template";
import ProductionPages, { UtilityLinks } from "./ProductionPages";
import {
  demoAdapter,
  createDflowAccountAdapter,
  type AccountAdapter,
} from "./account-adapter";
import { RouteContext } from "./shared";
import { site } from "./site.config";
import { pageInfo } from "./routes";
import { metadata } from "./metadata";
const Template = OriginalTemplate as ComponentType<{ assetBase?: string }>;
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="pd-root" data-template={site.id}>
        <main className="pd-main">
          <h1>Something didn’t load.</h1>
          <p>Your saved demo preferences are still in this browser.</p>
          <button className="pd-btn" onClick={() => location.reload()}>
            Try again
          </button>
          <a href="/help">Get help</a>
        </main>
      </div>
    ) : (
      this.props.children
    );
  }
}
export default function App({
  initialPath = "/",
  mountBase = "",
  accountAdapter,
  assetBase,
}: {
  initialPath?: string;
  mountBase?: string;
  accountAdapter?: AccountAdapter;
  assetBase?: string;
}) {
  const [path, setPath] = useState(initialPath.replace(/\/$/, "") || "/");
  const adapter = useMemo(
    () =>
      accountAdapter ||
      (site.demoOnly
        ? demoAdapter
        : site.backend === "dflow"
          ? createDflowAccountAdapter()
          : null),
    [accountAdapter],
  );
  useEffect(() => {
    const update = () => {
      let current = location.pathname.slice(mountBase.length) || "/";
      if (location.hash.startsWith("#/")) {
        current = location.hash.slice(1);
        if (current === "/home") current = "/";
        history.replaceState(null, "", mountBase + current);
      }
      setPath(current.replace(/\/$/, "") || "/");
    };
    update();
    if (mountBase && window.parent !== window) {
      window.parent.postMessage({type: "uivaro:ready", template: site.id}, location.origin);
    }
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
    };
  }, [mountBase]);
  useEffect(() => {
    const m = metadata(path, mountBase ? location.origin + mountBase : site.url);
    document.title = m.title;
    const tags: Record<string, string> = {
      description: m.description,
      robots: m.index ? "index,follow" : "noindex,follow",
      "og:title": m.title,
      "og:description": m.description,
      "og:url": m.canonical,
      "og:image": m.image,
      "twitter:title": m.title,
      "twitter:description": m.description,
      "twitter:image": m.image,
    };
    for (const [name, value] of Object.entries(tags)) {
      const tag = document.querySelector(
        `meta[${name.startsWith("og:") ? "property" : "name"}="${name}"]`,
      );
      tag?.setAttribute("content", value);
    }
    document
      .querySelector("link[rel=canonical]")
      ?.setAttribute("href", m.canonical);
  }, [path, mountBase]);
  function navigate(event: MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const a = (event.target as Element).closest("a");
    if (!a || a.target || a.hasAttribute("download")) return;
    const dest = new URL(a.href, location.href);
    if (
      dest.origin !== location.origin ||
      dest.search ||
      (dest.hash && !dest.hash.startsWith("#/"))
    )
      return;
    let next = dest.hash.startsWith("#/")
      ? dest.hash.slice(1)
      : dest.pathname.slice(mountBase.length);
    if (next === "/home") next = "/";
    if (next !== "/" && !pageInfo(next)) return;
    event.preventDefault();
    history.pushState(null, "", mountBase + next);
    setPath(next);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo(0, 0);
  }
  if (!adapter)
    return (
      <div className="pd-root" data-template={site.id}>
        <main className="pd-main">
          <h1>Account service not configured</h1>
          <p>
            This installation requires an AccountAdapter before connected mode
            can start. Public demo mode remains available in site.config.ts.
          </p>
        </main>
      </div>
    );
  const business = path === "/" || pageInfo(path)?.group === "business";
  return (
    <Boundary>
      <div onClick={navigate}>
        {path === "/components" ? <Reference base={mountBase}/> : business ? (
          <RouteContext.Provider value={path === "/" ? "home" : path.slice(1)}>
            <Template
              assetBase={assetBase || `${mountBase}/uivaro/${site.id}`}
            />
            <UtilityLinks base={mountBase} />
          </RouteContext.Provider>
        ) : (
          <ProductionPages
            key={path}
            path={path}
            base={mountBase}
            adapter={adapter}
          />
        )}
      </div>
    </Boundary>
  );
}
