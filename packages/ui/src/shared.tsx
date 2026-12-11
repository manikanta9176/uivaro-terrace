"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  MotionConfig,
} from "motion/react";
export { motion, useReducedMotion };

export function Icon({
  name = "arrow",
  size = 20,
}: {
  name?: string;
  size?: number;
}) {
  const paths: Record<string, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    bag: (
      <>
        <path d="M5 7h14l1 14H4L5 7Z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18M7 16v-5M12 16V7M17 16v-9" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 4v2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3m-2-7-2 2M7 17l-2 2M5 5l2 2m10 10 2 2" />
      </>
    ),
    card: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M2 10h20M6 15h4" />
      </>
    ),
    download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    chevron: <path d="m8 5 7 7-7 7" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    heart: <path d="M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6l-8 8Z" />,
    spark: <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}
export const RouteContext = createContext("home");
export function routeHref(route: string) {
  const base =
    typeof window !== "undefined"
      ? location.pathname.match(/^\/previews\/[^/]+/)?.[0] || ""
      : "";
  return base + (route === "home" || !route ? "/" : "/" + route);
}
export function useRoute() {
  const initialRoute = useContext(RouteContext);
  const [route, setRoute] = useState(initialRoute);
  useEffect(() => {
    const update = () => {
      if (location.hash && !location.hash.startsWith("#/")) return;
      try {
        setRoute(decodeURIComponent(location.hash.slice(2)) || initialRoute);
      } catch {
        setRoute("home");
      }
      window.scrollTo(0, 0);
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [initialRoute]);
  return route;
}
export function useSaved<T>(
  key: string,
  fallback: T,
): [T, (value: T | ((old: T) => T)) => void] {
  const [value, setValue] = useState<T>(fallback);
  const ready = useRef(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored));
    } catch {}
    ready.current = true;
  }, [key]);
  function save(next: T | ((old: T) => T)) {
    setValue((old) => {
      const result =
        typeof next === "function" ? (next as (old: T) => T)(old) : next;
      try {
        if (ready.current) localStorage.setItem(key, JSON.stringify(result));
      } catch {}
      return result;
    });
  }
  return [value, save];
}
export function Shell({
  children,
  theme,
}: {
  children: ReactNode;
  theme: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={`uv ${theme}`}>
        <a className="uv-skip" href="#main">
          Skip to content
        </a>
        {children}
      </div>
    </MotionConfig>
  );
}
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduced ? {} : { opacity: [0.65, 1], y: [24, 0] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
export function Story({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1.06]);
  const rotateX = useTransform(scrollYProgress, [0, 0.65, 1], [12, 0, -3]);
  const y = useTransform(scrollYProgress, [0, 1], [50, -40]);
  return (
    <div
      ref={ref}
      className={`uv-story ${className} ${reduce ? "uv-static" : ""}`}
    >
      <div className="uv-story-sticky">
        <motion.div
          className="uv-story-stage"
          style={reduce ? {} : { scale, rotateX, y }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
export function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      className="uv-dialog"
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="uv-dialog-head">
        <h2>{title}</h2>
        <button
          className="uv-icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function ContactForm({ label = "Send message" }: { label?: string }) {
  const [sent, setSent] = useState(false);
  return sent ? (
    <div className="uv-success" role="status">
      <Icon name="check" size={32} />
      <h3>Your demo message is ready.</h3>
      <p>
        This is a frontend preview. Nothing was sent. Connect your form service
        before publishing.
      </p>
      <button className="uv-btn" onClick={() => setSent(false)}>
        Write another message
      </button>
    </div>
  ) : (
    <form
      className="uv-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="uv-form-row">
        <label>
          Your name
          <input
            required
            name="name"
            autoComplete="name"
            placeholder="Alex Morgan"
          />
        </label>
        <label>
          Email address
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
          />
        </label>
      </div>
      <label>
        What are you working on?
        <textarea
          required
          name="message"
          minLength={10}
          rows={5}
          placeholder="Tell us a little about your project…"
        />
      </label>
      <button className="uv-btn" type="submit">
        {label}
      </button>
      <small>Demo form. No message is transmitted.</small>
    </form>
  );
}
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
export function Header({
  brand,
  links,
  action,
  onAction,
}: {
  brand: string;
  links: { title: string; route: string }[];
  action?: ReactNode;
  onAction?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="uv-header">
      <a className="uv-brand" href="#/home" onClick={() => setOpen(false)}>
        {brand}
      </a>
      <nav
        className={open ? "uv-nav open" : "uv-nav"}
        aria-label="Main navigation"
      >
        {links.map((l) => (
          <a href={`#/${l.route}`} key={l.route} onClick={() => setOpen(false)}>
            {l.title}
          </a>
        ))}
      </nav>
      <div className="uv-header-actions">
        {action && (
          <button className="uv-btn uv-btn-small" onClick={onAction}>
            {action}
          </button>
        )}
        <button
          className="uv-icon-btn uv-menu"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="uv-page-title">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div>
  );
}
export function Tag({ children }: { children: ReactNode }) {
  return <span className="uv-tag">{children}</span>;
}
export function Photo({
  src,
  alt,
  className = "",
  priority = false,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      style={style}
    />
  );
}
