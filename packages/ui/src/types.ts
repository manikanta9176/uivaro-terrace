export type Status =
  | "ready"
  | "running"
  | "healthy"
  | "active"
  | "building"
  | "deploying"
  | "queued"
  | "failed"
  | "stopped"
  | "sleeping"
  | "staged"
  | string;
export type AppResource = {
  id: string;
  name: string;
  status: Status;
  environment_id?: string;
  desired?: Record<string, unknown> | null;
  latest_release?: {
    image: string;
    revision: string;
    created_at: string;
  } | null;
  route?: {
    host: string;
    tls: string;
    custom_domains?: { host: string; tls: string }[];
  } | null;
};
export type Database = {
  id: string;
  name: string;
  provider: string;
  status: Status;
  backup_count?: number;
  desired?: Record<string, unknown>;
};
export type Environment = {
  id: string;
  name: string;
  type: string;
  status: string;
  application_count: number;
  service_count: number;
  applications: AppResource[];
  services: Database[];
};
export type Project = {
  id: string;
  name: string;
  description: string;
  status: string;
  application_count: number;
  service_count: number;
  environments: Environment[];
};
export type Overview = {
  projects: Project[];
  totals: {
    projects: number;
    environments: number;
    applications: number;
    services: number;
  };
};
export type Node = {
  id: string;
  type: string;
  ref_id: string;
  label: string;
  sublabel: string;
  icon: string;
  live: boolean;
  staged_op: string | null;
  position: { x: number; y: number } | null;
};
export type Edge = {
  id: string;
  source: string;
  target: string;
  kind: string;
  label: string;
};
export type Canvas = {
  environment_id: string;
  name: string;
  applications: AppResource[];
  services: Database[];
  nodes: Node[];
  edges: Edge[];
};
export type Change = {
  id: string;
  target: { type: string; id?: string; name?: string };
  op: string;
  key: string;
  summary?: string;
  stale: boolean;
  effects: string[];
  state: string;
  after?: unknown;
};
export type Draft = { revision: number; count: number; entries: Change[] };
export type Deployment = {
  id: string;
  service_id: string;
  service_name: string;
  status: Status;
  kind: string;
  phase: string;
  progress: number;
  commit: { sha: string; message?: string; branch?: string } | null;
  created_at: string;
  duration_ms: number | null;
  steps: { name: string; status: string; duration_ms?: number }[];
  failure?: { message?: string; reason?: string } | null;
};
export type Variable = {
  key: string;
  value: string | null;
  secret: boolean;
  updated_at: string;
};
export type LogLine = {
  cursor: string;
  at: string;
  level: string;
  source: string;
  message: string;
  app_name: string;
  instance: string;
};
export type Alert = {
  id: string;
  kind: string;
  severity: string;
  message: string;
  since?: string;
};
export type Identity = {
  workspace_id: string;
  email?: string;
  role: string;
  stage_only: boolean;
};
export type Workspace = {
  id: string;
  name: string;
  personal?: boolean;
  role?: string;
};
export type Page<T> = { items: T[]; next_page_token?: string | null };
export type Variant = "nodus" | "stratum" | "beacon" | "terrace";
