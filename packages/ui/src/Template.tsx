"use client";
import { routeHref } from "./shared";
import { site } from "./site.config";
import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, Shell, Dialog, useRoute } from "./shared";
import { Glyph } from "./icons";
import { useInfrastructure } from "./use-infrastructure";
import { api, ApiError } from "./client";
import type {
  Variant,
  Deployment,
  AppResource,
  Database,
  LogLine,
  Canvas,
} from "./types";
import "./styles.css";
const variants = {
  nodus: {
    name: "Nodus",
    tagline: "Your infrastructure. Connected.",
    caption: "A little clarity for everything you ship.",
    mark: "N",
    accent: "indigo",
  },
  stratum: {
    name: "Stratum",
    tagline: "Build something that stays.",
    caption: "Everything your product needs, in one workspace.",
    mark: "S",
    accent: "blue",
  },
  beacon: {
    name: "Beacon",
    tagline: "A clear signal. Every time.",
    caption: "Stay close to your services, deployments, and logs.",
    mark: "B",
    accent: "amber",
  },
  terrace: {
    name: "Terrace",
    tagline: "Room for your next idea.",
    caption: "A calmer place to grow your applications.",
    mark: "T",
    accent: "green",
  },
};
const tabs = [
  ["home", "Overview", "grid"],
  ["architecture", "Architecture", "layers"],
  ["deployments", "Deployments", "branch"],
  ["services", "Applications", "code"],
  ["databases", "Databases", "database"],
  ["logs", "Logs", "terminal"],
  ["variables", "Variables", "key"],
  ["domains", "Domains", "globe"],
  ["settings", "Settings", "settings"],
] as const;
const statusTone = (s: string) =>
  ["ready", "running", "healthy", "active", "succeeded", "success"].includes(s)
    ? "good"
    : ["failed", "error", "outage"].includes(s)
      ? "bad"
      : [
            "building",
            "deploying",
            "queued",
            "staged",
            "pending",
            "awaiting_decision",
          ].includes(s)
        ? "pending"
        : "quiet";
function Status({ value }: { value: string }) {
  return (
    <span className={`in-status ${statusTone(value)}`}>
      <i />
      {value.replaceAll("_", " ")}
    </span>
  );
}
function time(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
function age(value: string) {
  const min = Math.max(
    0,
    Math.round((Date.now() - new Date(value).getTime()) / 60000),
  );
  return min < 1
    ? "Just now"
    : min < 60
      ? `${min}m ago`
      : min < 1440
        ? `${Math.round(min / 60)}h ago`
        : `${Math.round(min / 1440)}d ago`;
}
function Empty({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="in-empty">
      <Glyph name="layers" size={32} />
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
function MiniBars({
  values,
  className = "",
}: {
  values: number[];
  className?: string;
}) {
  return (
    <span className={`in-minibars ${className}`} aria-hidden="true">
      {values.map((v, i) => (
        <i key={i} style={{ height: `${Math.max(8, v)}%` }} />
      ))}
    </span>
  );
}
function ResourceIcon({
  database = false,
  provider,
  name,
}: {
  database?: boolean;
  provider?: string;
  name?: string;
}) {
  return (
    <span
      className={`in-resource-icon ${database ? "database " + provider : name?.includes("worker") ? "worker" : "application"}`}
    >
      <Glyph
        name={
          database ? "database" : name?.includes("worker") ? "activity" : "code"
        }
        size={21}
      />
    </span>
  );
}
function Architecture({
  canvas,
  onSelect,
  compact = false,
}: {
  canvas: Canvas;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const nodes = canvas.nodes.filter((n) =>
    ["service", "database", "volume", "job", "connection", "domain"].includes(
      n.type,
    ),
  );
  const mapped = nodes.map((n, i) => ({
    ...n,
    position: n.position || {
      x: 65 + (i % 3) * 330,
      y: 70 + Math.floor(i / 3) * 280,
    },
  }));
  const maxX = Math.max(1060, ...mapped.map((n) => n.position.x + 300)),
    maxY = Math.max(620, ...mapped.map((n) => n.position.y + 180));
  return (
    <div className={`in-architecture ${compact ? "compact" : ""}`}>
      <div className="in-canvas-bar">
        <span>
          <i className="in-live-dot" /> {canvas.name || "Environment"}{" "}
          <span className="in-separator">/</span> {nodes.length} resources
        </span>
        <span>
          Private network <Glyph name="shield" size={14} />
        </span>
      </div>
      {nodes.length ? (
        <div className="in-canvas-viewport">
          <div
            className="in-canvas-dimensions"
            style={{ width: maxX * zoom, height: maxY * zoom }}
          >
            <div
              className="in-canvas-stage"
              style={{ width: maxX, height: maxY, transform: `scale(${zoom})` }}
            >
              <svg
                className="in-connectors"
                width={maxX}
                height={maxY}
                aria-hidden="true"
              >
                {canvas.edges.map((edge) => {
                  const a = mapped.find((n) => n.id === edge.source),
                    b = mapped.find((n) => n.id === edge.target);
                  if (!a || !b) return null;
                  const x1 = a.position.x + 125,
                    y1 = a.position.y + 136,
                    x2 = b.position.x + 125,
                    y2 = b.position.y;
                  return (
                    <g key={edge.id}>
                      <path
                        d={`M${x1} ${y1} C${x1} ${y1 + 80},${x2} ${y2 - 80},${x2} ${y2}`}
                        className="in-edge"
                      />
                      <path
                        d={`M${x1} ${y1} C${x1} ${y1 + 80},${x2} ${y2 - 80},${x2} ${y2}`}
                        className="in-edge-flow"
                      />
                    </g>
                  );
                })}
              </svg>
              {mapped.map((node) => {
                const resource =
                  canvas.applications.find((x) => x.id === node.ref_id) ||
                  canvas.services.find((x) => x.id === node.ref_id);
                return (
                  <button
                    className={`in-node ${node.live ? "" : "staged"}`}
                    key={node.id}
                    style={{ left: node.position.x, top: node.position.y }}
                    onClick={() => onSelect(node.ref_id)}
                    aria-label={`Inspect ${node.label}`}
                  >
                    <span className="in-node-port top" />
                    <div>
                      <ResourceIcon
                        database={node.type === "database"}
                        name={node.label}
                        provider={node.sublabel.toLowerCase()}
                      />
                      <span>
                        <b>{node.label}</b>
                        <small>{node.sublabel || node.type}</small>
                      </span>
                      <Glyph name="chevron" size={15} />
                    </div>
                    <footer>
                      <Status
                        value={
                          node.staged_op
                            ? "staged"
                            : resource?.status || "active"
                        }
                      />
                      <span>
                        {node.type === "database" ? "Persistent" : "Connected"}
                      </span>
                    </footer>
                    <span className="in-node-port bottom" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <Empty
          title="A clean canvas."
          text="Add your first application or database to see how it connects."
        />
      )}
      <div className="in-canvas-tools">
        <span>Drag the scrollbar to explore</span>
        <div>
          <button
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          >
            <Glyph name="minus" size={16} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))}
          >
            <Glyph name="plus" size={16} />
          </button>
          <button aria-label="Reset canvas zoom" onClick={() => setZoom(1)}>
            <Glyph name="focus" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
function DeployList({
  items,
  onSelect,
  short = false,
}: {
  items: Deployment[];
  onSelect: (d: Deployment) => void;
  short?: boolean;
}) {
  return (
    <div className="in-deploy-list">
      {items.slice(0, short ? 4 : items.length).map((d) => (
        <button
          key={d.id}
          className="in-deploy-row"
          onClick={() => onSelect(d)}
        >
          <span className={`in-deploy-icon ${statusTone(d.status)}`}>
            <Glyph
              name={
                statusTone(d.status) === "good"
                  ? "check"
                  : statusTone(d.status) === "bad"
                    ? "close"
                    : "refresh"
              }
              size={17}
            />
          </span>
          <span className="in-deploy-summary">
            <b>
              {d.commit?.message ||
                `${d.kind.replaceAll("_", " ")} · ${d.service_name}`}
            </b>
            <small>
              {d.service_name} <span>·</span> <Glyph name="branch" size={12} />
              {d.commit?.branch || d.kind}
              {d.commit && <code>{d.commit.sha.slice(0, 7)}</code>}
            </small>
          </span>
          <Status value={d.status} />
          <span className="in-deploy-time">
            {age(d.created_at)}
            <small>
              {d.duration_ms === null
                ? "In progress"
                : `${Math.round(d.duration_ms / 1000)}s`}
            </small>
          </span>
          <Glyph name="chevron" size={16} />
        </button>
      ))}
      {!items.length && (
        <Empty
          title="Your next release starts here."
          text="Deploy a staged change and its progress will appear here."
        />
      )}
    </div>
  );
}
function SignIn(props: { onConnected: () => Promise<void> }) {
  return site.demoOnly ? (
    <div className="in-form">
      <p>
        This public demo cannot connect to a live backend. Download the starter
        to configure your own installation.
      </p>
      <a href={routeHref("auth/sign-in")}>Explore the sign-in pages</a>
    </div>
  ) : (
    <LiveSignIn {...props} />
  );
}
function LiveSignIn({ onConnected }: { onConnected: () => Promise<void> }) {
  const [configured, setConfigured] = useState<boolean | null>(null),
    [challenge, setChallenge] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ configured: boolean; authenticated: boolean }>("/session")
      .then((s) => setConfigured(s.configured !== false))
      .catch((e) => setConfigured(e instanceof ApiError && e.status === 401));
  }, []);
  return (
    <form
      className="in-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        const fields = new FormData(e.currentTarget);
        try {
          const result = await api<{
            two_factor_required?: boolean;
            challenge_id?: string;
          }>(challenge ? "/session/challenge" : "/session", {
            method: "POST",
            body: challenge
              ? { challenge_id: challenge, code: fields.get("code") }
              : {
                  email: fields.get("email"),
                  password: fields.get("password"),
                  accept_terms: fields.get("terms") === "on",
                },
          });
          if (result.two_factor_required)
            setChallenge(result.challenge_id || "");
          else await onConnected();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p>Connect to the dflow API configured by the dashboard owner.</p>
      {configured === false && (
        <div className="in-callout">
          This preview runs in demo mode. Enable connected mode using the server
          setup in INTEGRATION.md.
        </div>
      )}
      {challenge ? (
        <label>
          Authenticator or recovery code
          <input autoFocus required name="code" autoComplete="one-time-code" />
        </label>
      ) : (
        <>
          <label>
            Email address
            <input required type="email" name="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
            />
          </label>
          <label className="in-checkbox">
            <input type="checkbox" name="terms" />I have reviewed and accept the
            service’s current terms, if required.
          </label>
        </>
      )}
      {error && (
        <p className="in-form-error" role="alert">
          {error}
        </p>
      )}
      <button className="in-primary" disabled={busy || configured === false}>
        {busy
          ? "Connecting…"
          : challenge
            ? "Verify and connect"
            : "Connect workspace"}
        <Glyph name="arrow" size={16} />
      </button>
      <small>
        Your session uses a server-managed HttpOnly cookie. This form never
        saves your password.
      </small>
    </form>
  );
}
export default function Infrastructure({
  variant = "terrace",
}: {
  variant?: Variant;
}) {
  const config = variants[variant],
    data = useInfrastructure(),
    route = useRoute();
  const page = tabs.some((t) => t[0] === route) ? route : "home";
  const reduced = useReducedMotion();
  const [menu, setMenu] = useState(false),
    [dialog, setDialog] = useState(""),
    [selected, setSelected] = useState(""),
    [deployment, setDeployment] = useState<Deployment | null>(null),
    [search, setSearch] = useState(""),
    [statusFilter, setStatusFilter] = useState("all"),
    [command, setCommand] = useState(""),
    [formError, setFormError] = useState(""),
    [copied, setCopied] = useState(false),
    [databaseProvider, setDatabaseProvider] = useState("postgresql");
  const [logApp, setLogApp] = useState(""),
    [logQuery, setLogQuery] = useState(""),
    [logLevel, setLogLevel] = useState(""),
    [logLines, setLogLines] = useState<LogLine[]>([]),
    [logError, setLogError] = useState(""),
    [logLoading, setLogLoading] = useState(false),
    [logLive, setLogLive] = useState(true),
    [logTick, setLogTick] = useState(0);
  const main = useRef<HTMLElement>(null);
  const resource =
    data.canvas.applications.find((a) => a.id === selected) ||
    data.canvas.services.find((a) => a.id === selected);
  const healthy = data.canvas.applications.filter(
    (a) => statusTone(a.status) === "good",
  ).length;
  const failed = data.deployments.filter((d) => d.status === "failed").length;
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    setMenu(false);
    setSearch("");
    setStatusFilter("all");
  }, [page]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setDialog("command");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!data.canvas.applications.some((a) => a.id === logApp))
      setLogApp(data.canvas.applications[0]?.id || "");
  }, [data.canvas.applications, logApp]);
  useEffect(() => {
    if (page !== "logs" || !logApp) {
      setLogLines([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLogLoading(true);
      setLogError("");
      data
        .loadLogs(logApp, logQuery, logLevel, controller.signal)
        .then((lines) => {
          if (!controller.signal.aborted) setLogLines(lines);
        })
        .catch((e) => {
          if (!controller.signal.aborted) setLogError(e.message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLogLoading(false);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [page, logApp, logQuery, logLevel, logTick, data.mode]);
  useEffect(() => {
    if (page !== "logs" || !logLive || data.mode === "demo") return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") setLogTick((t) => t + 1);
    }, 8000);
    return () => clearInterval(interval);
  }, [page, logLive, data.mode]);
  const open = (name: string) => {
    setFormError("");
    setDialog(name);
  };
  const inspect = (id: string) => {
    setSelected(id);
    setDialog("resource");
  };
  const services = data.canvas.applications.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()),
  );
  const deployments = data.deployments.filter(
    (d) =>
      (statusFilter === "all" || d.status === statusFilter) &&
      `${d.service_name} ${d.commit?.message || ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const addButton = (
    <button
      className="in-primary"
      disabled={
        !data.canWrite || data.busy || !data.environmentId || data.loading
      }
      onClick={() => open("create")}
    >
      <Glyph name="plus" size={17} />
      New resource
    </button>
  );
  const pageTitle =
    page === "home"
      ? variant === "nodus"
        ? "Your project, connected."
        : variant === "beacon"
          ? "Everything in view."
          : variant === "terrace"
            ? "A good place to grow."
            : "Let’s build what’s next."
      : tabs.find((t) => t[0] === page)?.[1] || "Overview";
  const graph = (
    <Architecture
      canvas={data.canvas}
      onSelect={inspect}
      compact={page === "home"}
    />
  );
  const applications = (tiles = false) => (
    <div className={tiles ? "in-app-tiles" : "in-app-list"}>
      {services.map((app) => (
        <button
          className="in-app-card"
          key={app.id}
          onClick={() => inspect(app.id)}
        >
          <ResourceIcon name={app.name} />
          <span>
            <b>{app.name}</b>
            <small>
              {app.route?.host ||
                app.latest_release?.image ||
                "Private application"}
            </small>
          </span>
          <Status value={app.status} />
          {tiles && (
            <div className="in-app-card-bottom">
              <span>
                <Glyph name="branch" size={12} />
                {app.latest_release?.revision?.slice(0, 7) || "No release"}
              </span>
              <span>
                View service <Glyph name="arrow" size={13} />
              </span>
            </div>
          )}
          {!tiles && <Glyph name="chevron" size={16} />}
        </button>
      ))}
      {!services.length && (
        <Empty
          title="No applications here yet."
          text="Add a service to this environment, then deploy the staged change."
          action={
            <button
              className="in-secondary"
              disabled={!data.canManageResources || !data.environmentId}
              onClick={() => open("app")}
            >
              Add application
            </button>
          }
        />
      )}
    </div>
  );
  const metrics = (
    <div className="in-stats">
      <div>
        <span>
          Applications <Glyph name="code" size={15} />
        </span>
        <strong>
          {data.canvas.applications.length}
          <small>{healthy} healthy</small>
        </strong>
        <div className="in-stat-track">
          <i
            style={{
              width: `${data.canvas.applications.length ? (healthy / data.canvas.applications.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>
      <div>
        <span>
          Databases <Glyph name="database" size={15} />
        </span>
        <strong>
          {data.canvas.services.length}
          <small>Persistent services</small>
        </strong>
        <div className="in-stat-foot">Everything has its place.</div>
      </div>
      <div>
        <span>
          Recent deployments <Glyph name="branch" size={15} />
        </span>
        <strong>
          {data.deployments.length}
          <small>{failed} failed</small>
        </strong>
        <MiniBars
          values={data.deployments
            .slice(0, 18)
            .reverse()
            .map((d) =>
              d.status === "ready" ? 75 : d.status === "failed" ? 25 : 45,
            )}
        />
      </div>
      <div>
        <span>
          Pending changes <Glyph name="layers" size={15} />
        </span>
        <strong>
          {data.draft.count}
          <small>{data.draft.count ? "Ready to review" : "Up to date"}</small>
        </strong>
        <button onClick={() => open("changes")} className="in-text-button">
          Review draft <Glyph name="arrow" size={13} />
        </button>
      </div>
    </div>
  );
  return (
    <Shell theme={`infra in-${variant}`}>
      <div className="in-shell">
        <aside className={`in-sidebar ${menu ? "open" : ""}`}>
          <a className="in-brand" href={routeHref("home")}>
            <span className="in-logo">{config.mark}</span>
            {config.name}
            <small>by uivaro</small>
          </a>
          <div className="in-workspace">
            <span className="in-avatar">A</span>
            <label>
              <span>Workspace</span>
              <select
                aria-label="Workspace"
                value={data.identity.workspace_id}
                onChange={(e) => void data.switchWorkspace(e.target.value)}
                disabled={data.busy}
              >
                {data.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            className="in-command-trigger"
            onClick={() => open("command")}
          >
            <Glyph name="search" size={16} />
            Quick search<kbd>⌘ K</kbd>
          </button>
          <p className="in-nav-label">Workspace</p>
          <nav aria-label="Dashboard">
            {tabs.map(([id, label, icon]) => (
              <a
                className={page === id ? "active" : ""}
                href={routeHref(`${id}`)}
                key={id}
                aria-current={page === id ? "page" : undefined}
              >
                <Glyph name={icon} />
                <span>{label}</span>
                {id === "deployments" && (
                  <small>{data.deployments.length}</small>
                )}
                {page === id && (
                  <motion.i
                    className="in-active-mark"
                    layoutId="active-nav"
                    transition={{ duration: reduced ? 0 : 0.18 }}
                  />
                )}
              </a>
            ))}
          </nav>
          <div className="in-sidebar-bottom">
            <div className="in-workspace-status">
              <Glyph name="shield" size={18} />
              <div>
                <b>
                  {data.mode === "demo"
                    ? "A space to explore"
                    : "Workspace connected"}
                </b>
                <p>
                  {data.mode === "demo"
                    ? "Try every flow. Make it yours."
                    : `${data.identity.role} access · ${!data.canDeploy ? "Staging only" : "Deploy enabled"}`}
                </p>
              </div>
            </div>
            <button
              onClick={() => open(data.mode === "demo" ? "connect" : "account")}
              className="in-profile"
            >
              <span className="in-avatar small">
                {(data.identity.email || "A")[0].toUpperCase()}
              </span>
              <span>
                <b>{data.identity.email?.split("@")[0] || "Workspace user"}</b>
                <small>
                  {data.mode === "demo"
                    ? "Demo workspace"
                    : "Connected account"}
                </small>
              </span>
              <Glyph name="settings" size={16} />
            </button>
          </div>
        </aside>
        {menu && (
          <button
            className="in-mobile-shade"
            aria-label="Close navigation"
            onClick={() => setMenu(false)}
          />
        )}
        <div className="in-content">
          <header className="in-topbar">
            <button
              className="in-icon-button in-menu"
              aria-label="Toggle navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Glyph name="menu" />
            </button>
            <div className="in-breadcrumb">
              <span className="in-breadcrumb-mark">
                <Glyph name="layers" size={16} />
              </span>
              <select
                aria-label="Project"
                value={data.projectId}
                disabled={data.loading || data.busy}
                onChange={(e) => data.selectProject(e.target.value)}
              >
                {data.overview.projects.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
                {!data.overview.projects.length && (
                  <option value="">No projects</option>
                )}
              </select>
              <span>/</span>
              <label className="in-environment">
                <i />
                <select
                  aria-label="Environment"
                  value={data.environmentId}
                  disabled={data.loading || data.busy}
                  onChange={(e) => data.setEnvironmentId(e.target.value)}
                >
                  {data.project?.environments.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                  {!data.project?.environments.length && (
                    <option value="">No environments</option>
                  )}
                </select>
              </label>
            </div>
            <div className="in-topbar-actions">
              <span className="in-mode-badge">
                {data.mode === "demo" ? "Demo" : "Connected"}
              </span>
              <button
                className="in-icon-button"
                aria-label="Refresh workspace"
                onClick={data.refresh}
                disabled={data.loading}
              >
                <Glyph name="refresh" size={17} />
              </button>
              <button
                className="in-icon-button"
                aria-label="View alerts"
                onClick={() => open("alerts")}
              >
                <Glyph name="bell" size={17} />
                {data.alerts.length > 0 && <i />}
              </button>
              <button
                className="in-icon-button in-help"
                aria-label="Open dashboard guide"
                onClick={() => open("guide")}
              >
                <Glyph name="book" size={17} />
              </button>
            </div>
          </header>
          {variant === "beacon" && (
            <div className="in-beacon-ribbon">
              <span>
                <i className="in-live-dot" />
                {healthy} applications healthy
              </span>
              <span>{data.alerts.length} workspace alerts</span>
              <span>
                <Glyph name="clock" size={13} />
                {data.mode === "demo"
                  ? "Illustrative workspace"
                  : "Updated on refresh"}
              </span>
            </div>
          )}
          <main className="in-main" id="main" tabIndex={-1} ref={main}>
            <div className="in-heading">
              <div>
                <p className="in-eyebrow">
                  {page === "home"
                    ? config.tagline
                    : `${data.project?.name || "Workspace"} / ${data.environment?.name || "Overview"}`}
                </p>
                <h1>{pageTitle}</h1>
                <p>
                  {page === "home"
                    ? config.caption
                    : page === "architecture"
                      ? "A shared view of your services and how they connect."
                      : page === "deployments"
                        ? "From the first build to the latest healthy release."
                        : page === "logs"
                          ? "The details behind what your applications are doing."
                          : page === "variables"
                            ? "Shared configuration, applied on your next deployment."
                            : page === "databases"
                              ? "Persistent services, with a clear place in your stack."
                              : page === "domains"
                                ? "A home on the internet for your applications."
                                : page === "settings"
                                  ? "Your workspace, on your terms."
                                  : "The services that make your product work."}
                </p>
              </div>
              <div className="in-heading-actions">
                {page === "home" && (
                  <button
                    className="in-secondary"
                    disabled={!data.canManageResources}
                    onClick={() => open("project")}
                  >
                    <Glyph name="plus" size={16} />
                    New project
                  </button>
                )}
                {["home", "architecture", "services", "databases"].includes(
                  page,
                ) && addButton}
                {page === "variables" && (
                  <button
                    className="in-primary"
                    disabled={!data.canWrite || !data.environmentId}
                    onClick={() => open("variable")}
                  >
                    <Glyph name="plus" size={16} />
                    Add variable
                  </button>
                )}
                {page === "domains" && (
                  <button
                    className="in-primary"
                    disabled={
                      !data.canManageResources ||
                      !data.canvas.applications.length
                    }
                    onClick={() => open("domain")}
                  >
                    <Glyph name="plus" size={16} />
                    Add domain
                  </button>
                )}
              </div>
            </div>
            {data.notice && (
              <div className="in-notice" role="status">
                <Glyph name="check" size={17} />
                {data.notice}
                <button
                  aria-label="Dismiss notification"
                  onClick={data.clearNotice}
                >
                  <Glyph name="close" size={15} />
                </button>
              </div>
            )}
            {data.error && (
              <div className="in-error" role="alert">
                <Glyph name="activity" size={18} />
                <span>{data.error}</span>
                <button onClick={data.refresh}>Retry</button>
                {data.mode === "live" && (
                  <button onClick={() => open("connect")}>Sign in</button>
                )}
              </div>
            )}
            {!data.canWrite && (
              <div className="in-callout">
                You have viewer access. You can explore every page; write
                controls are disabled.
              </div>
            )}
            {data.loading ? (
              <div className="in-loading" role="status">
                <div />
                <div />
                <div />
                <span>Loading your environment…</span>
              </div>
            ) : (
              <motion.div
                key={page + data.environmentId}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                {page === "home" && (
                  <>
                    {variant === "nodus" ? (
                      <>
                        <div className="in-section-head">
                          <div>
                            <h2>Project architecture</h2>
                            <p>One environment. Everything connected.</p>
                          </div>
                          <a href={routeHref("architecture")}>
                            Open canvas <Glyph name="external" size={14} />
                          </a>
                        </div>
                        {graph}
                        <div className="in-home-bottom">
                          <section className="in-panel">
                            <div className="in-panel-heading">
                              <h2>Recent deployments</h2>
                              <a href={routeHref("deployments")}>
                                View all <Glyph name="arrow" size={14} />
                              </a>
                            </div>
                            <DeployList
                              items={data.deployments}
                              onSelect={setDeployment}
                              short
                            />
                          </section>
                          <section className="in-panel in-project-summary">
                            <p className="in-eyebrow">In this environment</p>
                            <strong>
                              {data.canvas.applications.length +
                                data.canvas.services.length}
                              <span>resources working together</span>
                            </strong>
                            <div>
                              <span>Applications</span>
                              <b>{data.canvas.applications.length}</b>
                            </div>
                            <div>
                              <span>Databases</span>
                              <b>{data.canvas.services.length}</b>
                            </div>
                            <div>
                              <span>Pending changes</span>
                              <b>{data.draft.count}</b>
                            </div>
                          </section>
                        </div>
                      </>
                    ) : variant === "stratum" ? (
                      <>
                        {metrics}
                        <div className="in-section-head">
                          <div>
                            <h2>Your applications</h2>
                            <p>A little less setup. A lot more progress.</p>
                          </div>
                          <a href={routeHref("services")}>
                            View applications <Glyph name="arrow" size={14} />
                          </a>
                        </div>
                        {applications(true)}
                        <section className="in-panel">
                          <div className="in-panel-heading">
                            <h2>Deployment activity</h2>
                            <a href={routeHref("deployments")}>View history</a>
                          </div>
                          <DeployList
                            items={data.deployments}
                            onSelect={setDeployment}
                            short
                          />
                        </section>
                      </>
                    ) : variant === "beacon" ? (
                      <>
                        {metrics}
                        <div className="in-beacon-grid">
                          <section className="in-panel">
                            <div className="in-panel-heading">
                              <h2>
                                <Glyph name="activity" size={18} />
                                Release activity
                              </h2>
                              <a href={routeHref("deployments")}>
                                All deployments
                              </a>
                            </div>
                            <div className="in-release-timeline">
                              {data.deployments.map((d) => (
                                <button
                                  key={d.id}
                                  onClick={() => setDeployment(d)}
                                >
                                  <span className={statusTone(d.status)}>
                                    <Glyph
                                      name={
                                        statusTone(d.status) === "bad"
                                          ? "close"
                                          : "check"
                                      }
                                      size={16}
                                    />
                                  </span>
                                  <div>
                                    <small>
                                      {time(d.created_at)}{" "}
                                      <code>{d.commit?.sha.slice(0, 7)}</code>
                                    </small>
                                    <b>{d.service_name}</b>
                                    <p>{d.commit?.message || d.phase}</p>
                                  </div>
                                  <Status value={d.status} />
                                </button>
                              ))}
                            </div>
                          </section>
                          <div>
                            <section className="in-panel in-alert-panel">
                              <div className="in-panel-heading">
                                <h2>Needs attention</h2>
                                <span>{data.alerts.length}</span>
                              </div>
                              {data.alerts.map((a) => (
                                <article key={a.id}>
                                  <span className="in-alert-dot" />
                                  <div>
                                    <b>{a.kind.replaceAll("_", " ")}</b>
                                    <p>{a.message}</p>
                                    <small>
                                      {a.since
                                        ? age(a.since)
                                        : "Workspace alert"}
                                    </small>
                                  </div>
                                </article>
                              ))}
                              {!data.alerts.length && (
                                <p className="in-panel-pad">
                                  No active alerts. A good place to be.
                                </p>
                              )}
                            </section>
                            <section className="in-panel">
                              <div className="in-panel-heading">
                                <h2>Service health</h2>
                                <a href={routeHref("services")}>Explore</a>
                              </div>
                              {applications(false)}
                            </section>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="in-terrace-welcome">
                          <div>
                            <span className="in-eyebrow">
                              YOUR ENVIRONMENT, AT A GLANCE
                            </span>
                            <h2>
                              Good things
                              <br />
                              are taking shape.
                            </h2>
                            <p>
                              {healthy} healthy applications.{" "}
                              {data.canvas.services.length} databases.
                              <br />
                              Every part of your product, in its place.
                            </p>
                            <a
                              className="in-secondary"
                              href={routeHref("architecture")}
                            >
                              Explore your architecture{" "}
                              <Glyph name="arrow" size={15} />
                            </a>
                          </div>
                          <div className="in-terrace-art" aria-hidden="true">
                            <div />
                            <div />
                            <div />
                            <span>
                              <Glyph name="layers" size={48} />
                            </span>
                          </div>
                        </div>
                        <div className="in-section-head">
                          <div>
                            <h2>Your growing stack</h2>
                            <p>From a small idea to something people use.</p>
                          </div>
                          <a href={routeHref("services")}>
                            All applications <Glyph name="arrow" size={14} />
                          </a>
                        </div>
                        {applications(true)}
                        <div className="in-home-bottom">
                          <section className="in-panel">
                            <div className="in-panel-heading">
                              <h2>Latest releases</h2>
                              <a href={routeHref("deployments")}>View all</a>
                            </div>
                            <DeployList
                              items={data.deployments}
                              onSelect={setDeployment}
                              short
                            />
                          </section>
                          <section className="in-panel in-database-short">
                            <div className="in-panel-heading">
                              <h2>Data, settled in.</h2>
                            </div>
                            {data.canvas.services.map((db) => (
                              <button
                                key={db.id}
                                onClick={() => inspect(db.id)}
                              >
                                <ResourceIcon database provider={db.provider} />
                                <span>
                                  <b>{db.name}</b>
                                  <small>{db.provider}</small>
                                </span>
                                <Status value={db.status} />
                              </button>
                            ))}
                            {!data.canvas.services.length && (
                              <p className="in-panel-pad">
                                Your databases will appear here.
                              </p>
                            )}
                          </section>
                        </div>
                      </>
                    )}
                  </>
                )}
                {page === "architecture" && graph}
                {page === "services" && (
                  <>
                    <div className="in-toolbar">
                      <label className="in-search">
                        <Glyph name="search" size={17} />
                        <input
                          aria-label="Search applications"
                          placeholder="Find an application…"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </label>
                      <span>{services.length} applications</span>
                    </div>
                    {applications(variant !== "beacon")}
                  </>
                )}
                {page === "databases" && (
                  <div className="in-database-grid">
                    {data.canvas.services.map((db) => (
                      <button
                        className="in-db-card"
                        key={db.id}
                        onClick={() => inspect(db.id)}
                      >
                        <div>
                          <ResourceIcon database provider={db.provider} />
                          <Status value={db.status} />
                        </div>
                        <h2>{db.name}</h2>
                        <p>
                          {db.provider === "postgresql"
                            ? "PostgreSQL"
                            : db.provider === "redis"
                              ? "Redis"
                              : db.provider === "mysql"
                                ? "MySQL"
                                : "MongoDB"}
                        </p>
                        <div className="in-db-specs">
                          <span>
                            Storage
                            <b>
                              {String(
                                (
                                  db.desired?.parameters as
                                    Record<string, unknown> | undefined
                                )?.storage ||
                                  db.desired?.storage ||
                                  "Managed",
                              )}
                            </b>
                          </span>
                          <span>
                            Backups
                            <b>
                              {db.backup_count === undefined
                                ? "—"
                                : db.backup_count}
                            </b>
                          </span>
                        </div>
                        <footer>
                          View database <Glyph name="arrow" size={16} />
                        </footer>
                      </button>
                    ))}
                    <button
                      className="in-add-database"
                      disabled={!data.canManageResources || !data.environmentId}
                      onClick={() => open("database")}
                    >
                      <span>
                        <Glyph name="plus" size={24} />
                      </span>
                      <b>A home for your data</b>
                      <p>Add a managed database to this environment.</p>
                    </button>
                  </div>
                )}
                {page === "deployments" && (
                  <>
                    <div className="in-toolbar">
                      <div className="in-tabs">
                        {[
                          "all",
                          "ready",
                          "failed",
                          "building",
                          "deploying",
                        ].map((s) => (
                          <button
                            key={s}
                            className={statusFilter === s ? "active" : ""}
                            onClick={() => setStatusFilter(s)}
                          >
                            {s === "all"
                              ? "All deployments"
                              : s[0].toUpperCase() + s.slice(1)}
                          </button>
                        ))}
                      </div>
                      <label className="in-search">
                        <Glyph name="search" size={16} />
                        <input
                          aria-label="Search deployments"
                          placeholder="Search deployments…"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </label>
                    </div>
                    <section className="in-panel">
                      <DeployList
                        items={deployments}
                        onSelect={setDeployment}
                      />
                    </section>
                    {data.nextPage && (
                      <button
                        className="in-secondary"
                        disabled={data.busy}
                        onClick={() => void data.moreDeployments()}
                      >
                        Load more deployments
                      </button>
                    )}
                  </>
                )}
                {page === "logs" && (
                  <>
                    <div className="in-toolbar in-log-toolbar">
                      <label>
                        <span className="in-sr-only">Application logs</span>
                        <select
                          aria-label="Application logs"
                          value={logApp}
                          onChange={(e) => setLogApp(e.target.value)}
                        >
                          {data.canvas.applications.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="in-search">
                        <Glyph name="search" size={16} />
                        <input
                          maxLength={200}
                          aria-label="Search log messages"
                          placeholder="Search log messages…"
                          value={logQuery}
                          onChange={(e) => setLogQuery(e.target.value)}
                        />
                      </label>
                      <select
                        aria-label="Log level"
                        value={logLevel}
                        onChange={(e) => setLogLevel(e.target.value)}
                      >
                        <option value="">All levels</option>
                        {["info", "warn", "error", "debug"].map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                      <button
                        className={`in-secondary ${logLive ? "selected" : ""}`}
                        aria-pressed={logLive}
                        onClick={() => setLogLive(!logLive)}
                      >
                        <i className="in-live-dot" />
                        {logLive ? "Auto refresh" : "Paused"}
                      </button>
                    </div>
                    <section className="in-log-console">
                      <div>
                        <span>
                          <Glyph name="terminal" size={16} />
                          Runtime logs
                        </span>
                        <span>
                          {logLoading
                            ? "Fetching…"
                            : `${logLines.length} lines`}
                        </span>
                        <button
                          onClick={() => setLogTick((t) => t + 1)}
                          aria-label="Refresh logs"
                        >
                          <Glyph name="refresh" size={15} />
                        </button>
                      </div>
                      {logError ? (
                        <p className="in-form-error" role="alert">
                          {logError}
                        </p>
                      ) : !logApp ? (
                        <Empty
                          title="No application selected."
                          text="Create an application before viewing its runtime logs."
                        />
                      ) : (
                        <div
                          className="in-log-lines"
                          role="log"
                          aria-label="Runtime log entries"
                          aria-live="off"
                        >
                          {logLines.map((line, i) => (
                            <div key={line.cursor || i}>
                              <time>{time(line.at)}</time>
                              <span className={`in-log-level ${line.level}`}>
                                {line.level}
                              </span>
                              <span>{line.message}</span>
                            </div>
                          ))}
                          {!logLines.length && !logLoading && (
                            <p className="in-log-empty">
                              No log lines match these filters.
                            </p>
                          )}
                        </div>
                      )}
                      <footer>
                        <span>
                          {data.mode === "demo"
                            ? "Demo log data"
                            : "Bounded snapshots · refreshes every 8 seconds while visible"}
                        </span>
                        <span>Secrets are redacted by the API</span>
                      </footer>
                    </section>
                  </>
                )}
                {page === "variables" && (
                  <section className="in-panel">
                    <div className="in-panel-heading">
                      <h2>Shared environment variables</h2>
                      <span>{data.variables.length} variables</span>
                    </div>
                    <div className="in-table-scroll">
                      <table className="in-table">
                        <thead>
                          <tr>
                            <th>Key</th>
                            <th>Value</th>
                            <th>Type</th>
                            <th>Updated</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.variables.map((v) => (
                            <tr key={v.key}>
                              <td>
                                <code>{v.key}</code>
                              </td>
                              <td>
                                <code>
                                  {v.secret ? "••••••••••••" : v.value || "—"}
                                </code>
                              </td>
                              <td>
                                <span className="in-tag">
                                  <Glyph
                                    name={v.secret ? "key" : "code"}
                                    size={12}
                                  />
                                  {v.secret ? "Secret" : "Plain text"}
                                </span>
                              </td>
                              <td>{age(v.updated_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {!data.variables.length && (
                      <Empty
                        title="Keep configuration together."
                        text="Shared variables apply to every application in this environment."
                      />
                    )}
                    <p className="in-panel-note">
                      <Glyph name="shield" size={15} />
                      Secrets are write-only here. Changes are staged and roll
                      out on Deploy.
                    </p>
                  </section>
                )}
                {page === "domains" && (
                  <section className="in-panel">
                    <div className="in-panel-heading">
                      <h2>Public routes</h2>
                      <span>HTTPS & custom domains</span>
                    </div>
                    {data.canvas.applications
                      .filter((a) => a.route?.host)
                      .map((a) => (
                        <div className="in-domain-row" key={a.id}>
                          <span className="in-domain-icon">
                            <Glyph name="globe" size={22} />
                          </span>
                          <div>
                            <b>{a.route?.host}</b>
                            <small>{a.name}</small>
                          </div>
                          <Status
                            value={
                              a.route?.tls === "ready"
                                ? "ready"
                                : a.route?.tls || "pending"
                            }
                          />
                          <span className="in-tag">
                            <Glyph name="shield" size={13} />
                            TLS
                          </span>
                        </div>
                      ))}
                    {!data.canvas.applications.some((a) => a.route?.host) && (
                      <Empty
                        title="Give your application a home."
                        text="Add a hostname and deploy the pending route change."
                      />
                    )}
                    <p className="in-panel-note">
                      Configure the required DNS record with your provider. A
                      route becomes available after deployment and verification.
                    </p>
                  </section>
                )}
                {page === "settings" && (
                  <div className="in-settings-grid">
                    <section className="in-panel">
                      <div className="in-panel-heading">
                        <h2>Workspace connection</h2>
                        <span className="in-mode-badge">{data.mode}</span>
                      </div>
                      <div className="in-settings-body">
                        <p>
                          {data.mode === "demo"
                            ? "You’re exploring an illustrative workspace. Connect your own account when the server adapter is configured."
                            : "This dashboard is connected to the API configured on the server."}
                        </p>
                        <dl>
                          <div>
                            <dt>Workspace</dt>
                            <dd>
                              {data.workspaces.find(
                                (w) => w.id === data.identity.workspace_id,
                              )?.name || data.identity.workspace_id}
                            </dd>
                          </div>
                          <div>
                            <dt>Access</dt>
                            <dd>{data.identity.role}</dd>
                          </div>
                          <div>
                            <dt>Deployment permission</dt>
                            <dd>
                              {data.canDeploy
                                ? "Enabled"
                                : "Staging / read only"}
                            </dd>
                          </div>
                          <div>
                            <dt>Session</dt>
                            <dd>
                              {data.mode === "demo"
                                ? "Demo data"
                                : "HttpOnly cookie"}
                            </dd>
                          </div>
                        </dl>
                        <button
                          className="in-primary"
                          disabled={site.demoOnly}
                          title={
                            site.demoOnly
                              ? "Public demo: backend connections are disabled"
                              : undefined
                          }
                          onClick={() =>
                            data.mode === "demo"
                              ? open("connect")
                              : void data.disconnect()
                          }
                        >
                          {data.mode === "demo"
                            ? "Connect workspace"
                            : "Sign out and return to demo"}
                          <Glyph name="arrow" size={16} />
                        </button>
                      </div>
                    </section>
                    <section className="in-panel">
                      <div className="in-panel-heading">
                        <h2>Built to make sense.</h2>
                      </div>
                      <div className="in-settings-body">
                        <Glyph name="layers" size={40} />
                        <h3>{config.name} by Uivaro</h3>
                        <p>
                          Original interface. Real API contract. Yours to shape.
                        </p>
                        <p>
                          This edition covers projects, environments,
                          application and database creation, staged variables
                          and domains, deployments, architecture and runtime
                          logs.
                        </p>
                        <button
                          className="in-secondary"
                          onClick={() => open("guide")}
                        >
                          Read the dashboard guide{" "}
                          <Glyph name="book" size={16} />
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </motion.div>
            )}
            <footer className="in-page-footer">
              <span>{config.name} / Uivaro</span>
              <span>
                {data.mode === "demo"
                  ? "Illustrative data. Explore freely."
                  : "Your workspace. Your infrastructure."}
              </span>
              <button onClick={() => open("guide")}>
                Keyboard shortcuts <kbd>⌘ K</kbd>
              </button>
            </footer>
          </main>
          {data.draft.count > 0 && (
            <motion.div
              className="in-staging-dock"
              initial={reduced ? false : { y: 70, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <span className="in-draft-icon">
                <Glyph name="layers" size={20} />
              </span>
              <div>
                <b>
                  {data.draft.count} pending{" "}
                  {data.draft.count === 1 ? "change" : "changes"}
                </b>
                <small>Review, then make it live.</small>
              </div>
              <button className="in-secondary" onClick={() => open("changes")}>
                Review changes
              </button>
              <button
                className="in-primary"
                disabled={!data.canDeploy || data.busy}
                onClick={() => open("deploy")}
              >
                <Glyph name="play" size={14} />
                Deploy
              </button>
            </motion.div>
          )}
        </div>
      </div>
      {dialog && (
        <Dialog
          title={
            dialog === "command"
              ? "Jump to…"
              : dialog === "connect"
                ? "Connect your workspace"
                : dialog === "resource"
                  ? resource?.name || "Resource details"
                  : dialog === "changes"
                    ? "Pending changes"
                    : dialog === "deploy"
                      ? "Deploy these changes?"
                      : dialog === "discard"
                        ? "Discard pending changes?"
                        : dialog === "create"
                          ? "What are we building?"
                          : dialog === "app"
                            ? "Add an application"
                            : dialog === "database"
                              ? "Add a database"
                              : dialog === "variable"
                                ? "Add a shared variable"
                                : dialog === "domain"
                                  ? "Add a domain"
                                  : dialog === "project"
                                    ? "A place for your next project"
                                    : dialog === "alerts"
                                      ? "Workspace alerts"
                                      : dialog === "account"
                                        ? "Your account"
                                        : "A little guide to your workspace"
          }
          onClose={() => setDialog("")}
        >
          {dialog === "connect" && (
            <SignIn
              onConnected={async () => {
                await data.connect();
                setDialog("");
              }}
            />
          )}
          {dialog === "command" && (
            <div className="in-command">
              <label className="in-search">
                <Glyph name="search" size={18} />
                <input
                  autoFocus
                  aria-label="Search dashboard"
                  placeholder="Pages, applications, databases…"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                />
              </label>
              <p>Navigate</p>
              {tabs
                .filter((t) =>
                  t[1].toLowerCase().includes(command.toLowerCase()),
                )
                .map(([id, label, icon]) => (
                  <a
                    href={routeHref(`${id}`)}
                    key={id}
                    onClick={() => setDialog("")}
                  >
                    <Glyph name={icon} />
                    {label}
                    <Glyph name="arrow" size={15} />
                  </a>
                ))}
              {[...data.canvas.applications, ...data.canvas.services]
                .filter((a) =>
                  a.name.toLowerCase().includes(command.toLowerCase()),
                )
                .map((a) => (
                  <button key={a.id} onClick={() => inspect(a.id)}>
                    <Glyph name={"provider" in a ? "database" : "code"} />
                    {a.name}
                    <Glyph name="arrow" size={15} />
                  </button>
                ))}
            </div>
          )}
          {dialog === "create" && (
            <div className="in-create-options">
              {[
                [
                  "app",
                  "Application",
                  "Deploy from a public Git repository.",
                  "code",
                ],
                [
                  "database",
                  "Database",
                  "Give your data a persistent home.",
                  "database",
                ],
                [
                  "variable",
                  "Shared variable",
                  "Configuration for the whole environment.",
                  "key",
                ],
                [
                  "domain",
                  "Custom domain",
                  "A memorable address for your service.",
                  "globe",
                ],
              ].map(([id, title, text, icon]) => (
                <button
                  key={id}
                  disabled={
                    !data.canWrite ||
                    (id !== "variable" && !data.canManageResources) ||
                    (id === "domain" && !data.canvas.applications.length)
                  }
                  onClick={() => open(id)}
                >
                  <span>
                    <Glyph name={icon} size={25} />
                  </span>
                  <div>
                    <b>{title}</b>
                    <p>{text}</p>
                  </div>
                  <Glyph name="arrow" size={17} />
                </button>
              ))}
            </div>
          )}
          {["app", "database", "variable", "domain", "project"].includes(
            dialog,
          ) && (
            <form
              className="in-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setFormError("");
                const form = new FormData(e.currentTarget);
                const values = Object.fromEntries(form.entries());
                try {
                  await data.act(
                    dialog as
                      "app" | "database" | "variable" | "domain" | "project",
                    { ...values, secret: form.get("secret") === "on" },
                  );
                  setDialog("");
                } catch (err) {
                  setFormError((err as Error).message);
                }
              }}
            >
              {["app", "database", "project"].includes(dialog) && (
                <label>
                  {dialog === "project" ? "Project name" : "Name"}
                  <input
                    autoFocus
                    name="name"
                    required
                    pattern="[a-z][a-z0-9-]*"
                    maxLength={40}
                    placeholder={
                      dialog === "app"
                        ? "my-application"
                        : dialog === "database"
                          ? "primary-database"
                          : "my-next-project"
                    }
                  />
                  <small>Lowercase letters, numbers, and hyphens.</small>
                </label>
              )}
              {dialog === "project" && (
                <label>
                  Description
                  <input
                    name="description"
                    maxLength={280}
                    placeholder="A little context for your team"
                  />
                </label>
              )}
              {dialog === "app" && (
                <>
                  <label>
                    Public Git repository
                    <input
                      name="repo"
                      type="url"
                      required
                      pattern="https://.*"
                      placeholder="https://github.com/your-team/your-app"
                    />
                  </label>
                  <label>
                    Application port
                    <input
                      name="port"
                      type="number"
                      min={1}
                      max={65535}
                      required
                      defaultValue={3000}
                    />
                  </label>
                </>
              )}
              {dialog === "database" && (
                <>
                  <label>
                    Engine
                    <select
                      name="provider"
                      value={databaseProvider}
                      onChange={(e) => setDatabaseProvider(e.target.value)}
                    >
                      <option value="postgresql">PostgreSQL</option>
                      <option value="mysql">MySQL</option>
                      <option value="redis">Redis</option>
                      <option value="mongodb">MongoDB</option>
                    </select>
                  </label>
                  {databaseProvider !== "redis" && (
                    <label>
                      Database name
                      <input
                        name="database"
                        pattern="[a-z_][a-z0-9_]*"
                        maxLength={63}
                        placeholder="Defaults to the service name with underscores"
                      />
                    </label>
                  )}
                  {databaseProvider !== "redis" && (
                    <label>
                      Version
                      <select name="version" key={databaseProvider}>
                        {(databaseProvider === "postgresql"
                          ? ["18", "17", "16"]
                          : databaseProvider === "mysql"
                            ? ["8.0", "8.4"]
                            : ["8", "7", "6"]
                        ).map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Storage
                    <select name="storage">
                      <option>20Gi</option>
                      <option>5Gi</option>
                      <option>50Gi</option>
                      <option>100Gi</option>
                    </select>
                  </label>
                </>
              )}
              {dialog === "variable" && (
                <>
                  <label>
                    Key
                    <input
                      autoFocus
                      required
                      name="key"
                      pattern="[A-Za-z_][A-Za-z0-9_]*"
                      placeholder="LOG_LEVEL"
                    />
                  </label>
                  <label>
                    Value
                    <input
                      required
                      name="value"
                      type="password"
                      autoComplete="off"
                      placeholder="Enter a value"
                    />
                  </label>
                  <label className="in-checkbox">
                    <input type="checkbox" name="secret" defaultChecked />
                    Store as a secret
                  </label>
                  <p className="in-callout">
                    This change affects every application in the environment. It
                    takes effect on Deploy.
                  </p>
                </>
              )}
              {dialog === "domain" && (
                <>
                  <label>
                    Application
                    <select name="app_id">
                      {data.canvas.applications.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Hostname
                    <input
                      autoFocus
                      required
                      name="host"
                      placeholder="app.example.com"
                      pattern="[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                    />
                  </label>
                </>
              )}
              {formError && (
                <p className="in-form-error" role="alert">
                  {formError}
                </p>
              )}
              <button
                className="in-primary"
                disabled={
                  data.busy ||
                  !data.canWrite ||
                  (dialog !== "variable" && !data.canManageResources)
                }
              >
                {data.busy
                  ? "Saving…"
                  : dialog === "project"
                    ? "Create project"
                    : "Stage change"}
                <Glyph name="arrow" size={16} />
              </button>
              <small>
                {dialog === "project"
                  ? "Creates a project with a production environment."
                  : "Nothing goes live until you review and deploy the pending changes."}
              </small>
            </form>
          )}
          {dialog === "resource" &&
            (resource ? (
              <div className="in-resource-detail">
                <div>
                  <ResourceIcon
                    database={"provider" in resource}
                    provider={
                      "provider" in resource ? resource.provider : undefined
                    }
                    name={resource.name}
                  />
                  <Status value={resource.status} />
                </div>
                <dl>
                  <div>
                    <dt>Resource ID</dt>
                    <dd>
                      <code>{resource.id}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>Environment</dt>
                    <dd>{data.environment?.name}</dd>
                  </div>
                  <div>
                    <dt>Kind</dt>
                    <dd>
                      {"provider" in resource
                        ? resource.provider
                        : "Application"}
                    </dd>
                  </div>
                  {"latest_release" in resource && resource.latest_release && (
                    <div>
                      <dt>Current image</dt>
                      <dd>
                        <code>{resource.latest_release.image}</code>
                      </dd>
                    </div>
                  )}
                  {"route" in resource && resource.route && (
                    <div>
                      <dt>Hostname</dt>
                      <dd>{resource.route.host}</dd>
                    </div>
                  )}
                </dl>
                <div className="in-dialog-actions">
                  {"provider" in resource ? (
                    <button
                      className="in-secondary"
                      onClick={() => {
                        location.hash = "/databases";
                        setDialog("");
                      }}
                    >
                      View databases
                    </button>
                  ) : (
                    <button
                      className="in-primary"
                      onClick={() => {
                        setLogApp(resource.id);
                        location.hash = "/logs";
                        setDialog("");
                      }}
                    >
                      View runtime logs <Glyph name="terminal" size={16} />
                    </button>
                  )}
                  <button
                    className="in-secondary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(resource.id);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      } catch {
                        setFormError(
                          "Clipboard unavailable. Select the resource ID above to copy it.",
                        );
                      }
                    }}
                  >
                    {copied ? "Copied" : "Copy ID"}
                    <Glyph name="copy" size={15} />
                  </button>
                </div>
                {formError && <p role="alert">{formError}</p>}
              </div>
            ) : (
              <Empty
                title="Resource details are unavailable."
                text="This graph node is not an application or database in the current snapshot."
              />
            ))}
          {dialog === "changes" && (
            <div className="in-changes">
              {data.draft.entries.map((entry) => (
                <article key={entry.id}>
                  <span>
                    <Glyph
                      name={
                        entry.op.includes("variable")
                          ? "key"
                          : entry.op.includes("domain")
                            ? "globe"
                            : "layers"
                      }
                      size={18}
                    />
                  </span>
                  <div>
                    <b>
                      {entry.summary ||
                        `${entry.op} · ${entry.target.name || entry.target.id || entry.key}`}
                    </b>
                    <p>
                      {entry.effects.join(", ")}
                      {entry.stale ? " · Needs review" : ""}
                    </p>
                  </div>
                  <span className="in-tag">
                    {entry.stale ? "Stale" : "Pending"}
                  </span>
                </article>
              ))}
              {!data.draft.count && (
                <Empty
                  title="All caught up."
                  text="Your next staged change will appear here."
                />
              )}
              {data.draft.count > 0 && (
                <div className="in-dialog-actions">
                  <button
                    className="in-secondary"
                    disabled={!data.canWrite}
                    onClick={() => open("discard")}
                  >
                    Discard all
                  </button>
                  <button
                    className="in-primary"
                    disabled={
                      !data.canDeploy || data.draft.entries.some((e) => e.stale)
                    }
                    onClick={() => open("deploy")}
                  >
                    Review deployment <Glyph name="arrow" size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
          {["deploy", "discard"].includes(dialog) && (
            <div className="in-confirm">
              <p>
                {dialog === "deploy"
                  ? `${data.draft.count} changes will be applied to ${data.environment?.name}. Review the effects before continuing.`
                  : "Every pending change in this shared environment draft will be removed."}
              </p>
              <ul>
                {data.draft.entries.map((e) => (
                  <li key={e.id}>
                    {e.summary || e.op} <span>{e.effects.join(", ")}</span>
                  </li>
                ))}
              </ul>
              {data.mode === "demo" && (
                <div className="in-callout">
                  Demo mode: no real infrastructure is affected.
                </div>
              )}
              {formError && (
                <p className="in-form-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="in-dialog-actions">
                <button
                  className="in-secondary"
                  onClick={() => open("changes")}
                >
                  Back to review
                </button>
                <button
                  className={dialog === "discard" ? "in-danger" : "in-primary"}
                  disabled={
                    data.busy ||
                    !data.canWrite ||
                    (dialog === "deploy" &&
                      (!data.canDeploy ||
                        data.draft.entries.some((e) => e.stale)))
                  }
                  onClick={async () => {
                    try {
                      await data.act(dialog as "deploy" | "discard");
                      setDialog("");
                      if (dialog === "deploy") location.hash = "/deployments";
                    } catch (e) {
                      setFormError((e as Error).message);
                    }
                  }}
                >
                  {data.busy
                    ? "Working…"
                    : dialog === "deploy"
                      ? "Confirm deployment"
                      : "Discard all changes"}
                </button>
              </div>
            </div>
          )}
          {dialog === "alerts" && (
            <div className="in-alert-detail">
              {data.alerts.map((a) => (
                <article key={a.id}>
                  <Status value={a.severity} />
                  <h3>{a.kind.replaceAll("_", " ")}</h3>
                  <p>{a.message}</p>
                  <small>{a.since ? age(a.since) : "Workspace alert"}</small>
                </article>
              ))}
              {!data.alerts.length && (
                <Empty
                  title="A clear view ahead."
                  text="No active workspace alerts were reported."
                />
              )}
            </div>
          )}
          {dialog === "account" && (
            <div className="in-form">
              <p>{data.identity.email}</p>
              <p>{data.identity.role} access</p>
              <button
                className="in-secondary"
                onClick={async () => {
                  await data.disconnect();
                  setDialog("");
                }}
              >
                Sign out <Glyph name="logout" size={16} />
              </button>
            </div>
          )}
          {dialog === "guide" && (
            <div className="in-guide">
              <p>
                Start with a project and environment. Add applications or
                databases, then review pending changes before deployment.
              </p>
              <ol>
                <li>
                  <b>Stage with confidence.</b> Variables, new services, and
                  domains first go into the environment draft.
                </li>
                <li>
                  <b>Review the whole change.</b> The staging dock shows what
                  will change. Deploy uses the current draft revision; a
                  conflicting change asks you to refresh.
                </li>
                <li>
                  <b>Stay close to your release.</b> Deployment history and
                  runtime logs help you see what happened.
                </li>
              </ol>
              <p>
                <kbd>⌘ K</kbd> or <kbd>Ctrl K</kbd> opens quick navigation.{" "}
                <kbd>Esc</kbd> closes a dialog. The interface respects
                reduced-motion settings.
              </p>
              <p>
                {data.mode === "demo"
                  ? "This public demo uses illustrative data and does not contact dflow. Connected mode requires the included server adapter."
                  : "Connected mode uses the dflow API. Your server configuration selects the backend."}
              </p>
            </div>
          )}
        </Dialog>
      )}
      {deployment && (
        <Dialog
          title={deployment.service_name || "Deployment details"}
          onClose={() => setDeployment(null)}
        >
          <div className="in-deployment-detail">
            <div>
              <Status value={deployment.status} />
              <code>{deployment.id}</code>
            </div>
            <h3>{deployment.commit?.message || deployment.phase}</h3>
            <p>
              {deployment.commit?.branch || deployment.kind} ·{" "}
              {age(deployment.created_at)}
            </p>
            <div className="in-progress">
              <motion.i
                initial={false}
                animate={{ width: `${deployment.progress}%` }}
                transition={{ duration: reduced ? 0 : 0.5 }}
              />
            </div>
            <ol>
              {deployment.steps.map((s, i) => (
                <li key={i}>
                  <span>
                    <Glyph
                      name={
                        statusTone(s.status) === "good"
                          ? "check"
                          : statusTone(s.status) === "bad"
                            ? "close"
                            : "clock"
                      }
                      size={16}
                    />
                  </span>
                  <b>{s.name}</b>
                  <Status value={s.status} />
                </li>
              ))}
            </ol>
            {deployment.failure && (
              <div className="in-error">
                {deployment.failure.message ||
                  deployment.failure.reason ||
                  "This deployment failed. Inspect the runtime and build output in your control plane."}
              </div>
            )}
            <button
              className="in-secondary"
              onClick={() => {
                setDeployment(null);
                location.hash = "/logs";
                setLogApp(deployment.service_id);
              }}
            >
              Open runtime logs <Glyph name="terminal" size={15} />
            </button>
          </div>
        </Dialog>
      )}
    </Shell>
  );
}
