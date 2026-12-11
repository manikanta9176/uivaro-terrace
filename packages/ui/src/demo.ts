import type {
  Overview,
  Canvas,
  Draft,
  Deployment,
  Variable,
  LogLine,
  Alert,
  Workspace,
  Identity,
} from "./types";
export const demoIdentity: Identity = {
  workspace_id: "ws-demo",
  email: "alex@example.com",
  role: "owner",
  stage_only: false,
};
export const demoWorkspaces: Workspace[] = [
  { id: "ws-demo", name: "Acme engineering", personal: false },
];
const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60000).toISOString();
export function createDemo() {
  const apps = [
    {
      id: "app-web",
      name: "web-app",
      status: "running",
      environment_id: "env-prod",
      latest_release: {
        image: "ghcr.io/example/web:1.4.2",
        revision: "8f3a91c",
        created_at: ago(12),
      },
      route: { host: "web.example.com", tls: "ready" },
    },
    {
      id: "app-api",
      name: "api-gateway",
      status: "running",
      environment_id: "env-prod",
      latest_release: {
        image: "ghcr.io/example/api:2.8.0",
        revision: "a7c2e10",
        created_at: ago(35),
      },
      route: { host: "api.example.com", tls: "ready" },
    },
    {
      id: "app-worker",
      name: "background-worker",
      status: "running",
      environment_id: "env-prod",
      latest_release: {
        image: "ghcr.io/example/worker:1.2.0",
        revision: "c9d6e44",
        created_at: ago(120),
      },
    },
  ];
  const dbs = [
    {
      id: "db-postgres",
      name: "postgres-primary",
      provider: "postgresql",
      status: "ready",
      backup_count: 7,
      desired: { version: "18", storage: "20Gi" },
    },
    {
      id: "db-redis",
      name: "redis-cache",
      provider: "redis",
      status: "ready",
      backup_count: 3,
      desired: { storage: "5Gi" },
    },
  ];
  const prod = {
    id: "env-prod",
    name: "production",
    type: "production",
    status: "active",
    application_count: 3,
    service_count: 2,
    applications: apps,
    services: dbs,
  };
  const overview: Overview = {
    projects: [
      {
        id: "project-atlas",
        name: "atlas-platform",
        description: "The next chapter of your product.",
        status: "healthy",
        application_count: 3,
        service_count: 2,
        environments: [
          prod,
          {
            ...prod,
            id: "env-preview",
            name: "preview",
            type: "preview",
            applications: [],
            services: [],
            application_count: 0,
            service_count: 0,
          },
        ],
      },
      {
        id: "project-docs",
        name: "developer-docs",
        description: "A home for everything your team knows.",
        status: "empty",
        application_count: 0,
        service_count: 0,
        environments: [
          {
            ...prod,
            id: "env-docs",
            name: "production",
            applications: [],
            services: [],
            application_count: 0,
            service_count: 0,
          },
        ],
      },
    ],
    totals: { projects: 2, environments: 3, applications: 3, services: 2 },
  };
  const canvas: Canvas = {
    environment_id: "env-prod",
    name: "production",
    applications: apps,
    services: dbs,
    nodes: [
      ...apps.map((a, i) => ({
        id: "service:" + a.id,
        type: "service",
        ref_id: a.id,
        label: a.name,
        sublabel:
          i === 0
            ? "Public service"
            : i === 1
              ? "API service"
              : "Background service",
        icon: "code",
        live: true,
        staged_op: null,
        position: { x: 70 + i * 330, y: i === 1 ? 140 : 70 },
      })),
      ...dbs.map((d, i) => ({
        id: "database:" + d.id,
        type: "database",
        ref_id: d.id,
        label: d.name,
        sublabel: d.provider === "postgresql" ? "PostgreSQL 18" : "Redis",
        icon: "database",
        live: true,
        staged_op: null,
        position: { x: 235 + i * 400, y: 360 },
      })),
    ],
    edges: [
      {
        id: "e1",
        source: "service:app-web",
        target: "service:app-api",
        kind: "depends_on",
        label: "Internal network",
      },
      {
        id: "e2",
        source: "service:app-api",
        target: "database:db-postgres",
        kind: "database_binding",
        label: "Database binding",
      },
      {
        id: "e3",
        source: "service:app-api",
        target: "database:db-redis",
        kind: "database_binding",
        label: "Cache",
      },
      {
        id: "e4",
        source: "service:app-worker",
        target: "database:db-redis",
        kind: "database_binding",
        label: "Queue",
      },
    ],
  };
  const deployments: Deployment[] = [
    [
      "web-app",
      "app-web",
      "ready",
      "Refine checkout and improve load time",
      "8f3a91c",
      12,
    ],
    [
      "api-gateway",
      "app-api",
      "ready",
      "Add regional inventory endpoints",
      "a7c2e10",
      35,
    ],
    [
      "web-app",
      "app-web",
      "failed",
      "Update deployment configuration",
      "592de10",
      65,
    ],
    [
      "background-worker",
      "app-worker",
      "ready",
      "Process new notification events",
      "c9d6e44",
      120,
    ],
    [
      "api-gateway",
      "app-api",
      "ready",
      "Improve health check response",
      "134bdc2",
      240,
    ],
  ].map(([name, id, status, msg, sha, min], i) => ({
    id: "deploy-" + i,
    service_id: String(id),
    service_name: String(name),
    status: String(status),
    kind: "deploy",
    phase: status === "failed" ? "Build failed" : "Deployment complete",
    progress: status === "failed" ? 45 : 100,
    commit: { sha: String(sha), message: String(msg), branch: "main" },
    created_at: ago(Number(min)),
    duration_ms: status === "failed" ? 28000 : 42000 + i * 6000,
    steps: [
      { name: "Build", status: status === "failed" ? "failed" : "ready" },
      { name: "Deploy", status: status === "failed" ? "queued" : "ready" },
      {
        name: "Health check",
        status: status === "failed" ? "queued" : "ready",
      },
    ],
    failure:
      status === "failed"
        ? {
            message:
              "Build command exited with status 1. Check the build configuration.",
          }
        : null,
  }));
  const variables: Variable[] = [
    {
      key: "NODE_ENV",
      value: "production",
      secret: false,
      updated_at: ago(120),
    },
    { key: "LOG_LEVEL", value: "info", secret: false, updated_at: ago(60) },
    { key: "SESSION_SECRET", value: null, secret: true, updated_at: ago(240) },
  ];
  const logs: LogLine[] = Array.from({ length: 22 }, (_, i) => ({
    cursor: "line-" + i,
    at: ago(22 - i),
    level: i === 8 ? "warn" : i === 16 ? "error" : "info",
    source: "runtime",
    message:
      i === 8
        ? "Request exceeded latency threshold: GET /api/products (842ms)"
        : i === 16
          ? "Upstream request timed out; retry scheduled"
          : i % 3 === 0
            ? "GET /api/health 200 · 4ms"
            : i % 3 === 1
              ? "Request completed successfully · GET /api/products · 18ms"
              : "Connection pool healthy · active=4 idle=12",
    app_name: "api-gateway",
    instance: "api-gateway-1",
  }));
  const alerts: Alert[] = [
    {
      id: "alert-1",
      kind: "deployment",
      severity: "advisory",
      message:
        "One earlier deployment failed. The previous healthy release is serving traffic.",
      since: ago(65),
    },
  ];
  return {
    overview,
    canvas,
    deployments,
    variables,
    logs,
    alerts,
    draft: { revision: 0, count: 0, entries: [] } as Draft,
  };
}
