"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { api, allPages, ApiError, segment } from "./client";
import { permissions } from "./permissions";
import { createDemo, demoIdentity, demoWorkspaces } from "./demo";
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
  Page,
} from "./types";
export function useInfrastructure() {
  const [demo, setDemo] = useState(createDemo);
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [overview, setOverview] = useState<Overview>(demo.overview);
  const [identity, setIdentity] = useState<Identity>(demoIdentity);
  const [workspaces, setWorkspaces] = useState<Workspace[]>(demoWorkspaces);
  const [projectId, setProjectId] = useState("project-atlas");
  const [environmentId, setEnvironmentId] = useState("env-prod");
  const [canvas, setCanvas] = useState<Canvas>(demo.canvas);
  const [draft, setDraft] = useState<Draft>(demo.draft);
  const [deployments, setDeployments] = useState<Deployment[]>(
    demo.deployments,
  );
  const [variables, setVariables] = useState<Variable[]>(demo.variables);
  const [alerts, setAlerts] = useState<Alert[]>(demo.alerts);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, refresh] = useState(0);
  const epoch = useRef(0);
  const project = overview.projects.find((p) => p.id === projectId);
  const environment = project?.environments.find((e) => e.id === environmentId);
  const { canWrite, canManageResources, canDeploy } = permissions(
    identity.role,
    identity.stage_only,
  );
  const loadAccount = useCallback(async (signal?: AbortSignal) => {
    let who = await api<Identity>("/v1/whoami", { signal });
    const spaces = await allPages<Workspace>("/v1/workspaces", signal);
    if (!who.workspace_id && spaces[0]) {
      await api("/session/workspace", {
        method: "POST",
        body: { workspace_id: spaces[0].id },
        signal,
      });
      who = await api<Identity>("/v1/whoami", { signal });
    }
    if (!who.workspace_id)
      throw new Error(
        "Create a workspace in your dflow account before connecting.",
      );
    const data = await api<Overview>(
      `/v1/workspaces/${segment(who.workspace_id)}/overview`,
      { signal },
    );
    return { who, spaces, data };
  }, []);
  async function connect() {
    setBusy(true);
    setError("");
    try {
      const { who, spaces, data } = await loadAccount();
      setIdentity(who);
      setWorkspaces(spaces);
      setOverview(data);
      setProjectId(data.projects[0]?.id || "");
      setEnvironmentId(data.projects[0]?.environments[0]?.id || "");
      setMode("live");
      setNotice(
        "Connected to your workspace. Changes are staged until you deploy.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection failed.");
      throw e;
    } finally {
      setBusy(false);
    }
  }
  async function disconnect() {
    await api("/session", { method: "DELETE" }).catch(() => {});
    setMode("demo");
    setIdentity(demoIdentity);
    setWorkspaces(demoWorkspaces);
    setOverview(demo.overview);
    setProjectId("project-atlas");
    setEnvironmentId("env-prod");
    setError("");
    setNotice("Demo workspace restored.");
  }
  async function switchWorkspace(id: string) {
    if (mode === "demo") return;
    setBusy(true);
    setError("");
    try {
      await api("/session/workspace", {
        method: "POST",
        body: { workspace_id: id },
      });
      const { who, spaces, data } = await loadAccount();
      setIdentity(who);
      setWorkspaces(spaces);
      setOverview(data);
      setProjectId(data.projects[0]?.id || "");
      setEnvironmentId(data.projects[0]?.environments[0]?.id || "");
      refresh((n) => n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function selectProject(id: string) {
    setProjectId(id);
    setEnvironmentId(
      overview.projects.find((p) => p.id === id)?.environments[0]?.id || "",
    );
    setNotice("");
    setError("");
  }
  useEffect(() => {
    const controller = new AbortController();
    const current = ++epoch.current;
    setError("");
    const empty: Canvas = {
      environment_id: environmentId,
      name: environment?.name || "",
      applications: [],
      services: [],
      nodes: [],
      edges: [],
    };
    if (mode === "demo") {
      setOverview(demo.overview);
      const primary = environmentId === "env-prod";
      setCanvas(primary ? demo.canvas : empty);
      setDraft(primary ? demo.draft : { revision: 0, count: 0, entries: [] });
      setDeployments(primary ? demo.deployments : []);
      setVariables(primary ? demo.variables : []);
      setAlerts(primary ? demo.alerts : []);
      setNextPage(null);
      setLoading(false);
      return () => controller.abort();
    }
    setCanvas(empty);
    setDraft({ revision: 0, count: 0, entries: [] });
    setDeployments([]);
    setVariables([]);
    setAlerts([]);
    setNextPage(null);
    if (!environmentId) {
      setLoading(false);
      return () => controller.abort();
    }
    setLoading(true);
    const base = `/v1/environments/${segment(environmentId)}`;
    Promise.all([
      api<Canvas>(base + "/canvas", { signal: controller.signal }),
      api<Draft>(base + "/changes", { signal: controller.signal }),
      api<Page<Deployment>>(base + "/deployments?days=14&page_size=50", {
        signal: controller.signal,
      }),
      allPages<Variable>(base + "/variables", controller.signal),
      api<{ items: Alert[] }>(
        `/v1/workspaces/${segment(identity.workspace_id)}/alerts`,
        { signal: controller.signal },
      ),
    ])
      .then(([c, d, dp, v, a]) => {
        if (epoch.current !== current) return;
        setCanvas(c);
        setDraft(d);
        setDeployments(dp.items);
        setNextPage(dp.next_page_token || null);
        setVariables(v);
        setAlerts(a.items || []);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Unable to load this environment.",
          );
      })
      .finally(() => {
        if (epoch.current === current) setLoading(false);
      });
    return () => controller.abort();
  }, [mode, environmentId, revision, demo, identity.workspace_id]);
  async function act(
    kind:
      | "app"
      | "database"
      | "variable"
      | "domain"
      | "deploy"
      | "discard"
      | "project",
    values: Record<string, unknown> = {},
  ) {
    if (
      !canWrite ||
      (["project", "app", "database", "domain"].includes(kind) &&
        !canManageResources) ||
      (kind === "deploy" && !canDeploy)
    )
      throw new Error("Your role does not allow this action.");
    if (!environmentId && kind !== "project")
      throw new Error("Choose an environment first.");
    setBusy(true);
    setError("");
    try {
      if (mode === "demo") {
        if (environmentId !== "env-prod" && kind !== "project")
          throw new Error(
            "Use the production demo environment to explore staged changes. Other demo environments illustrate empty states.",
          );
        setDemo((old) => {
          if (kind === "discard")
            return {
              ...old,
              draft: {
                revision: old.draft.revision + 1,
                count: 0,
                entries: [],
              },
            };
          if (kind === "project") {
            const id = "project-" + Date.now();
            const env = {
              id: "env-" + Date.now(),
              name: "production",
              type: "production",
              status: "active",
              application_count: 0,
              service_count: 0,
              applications: [],
              services: [],
            };
            return {
              ...old,
              overview: {
                ...old.overview,
                projects: [
                  ...old.overview.projects,
                  {
                    id,
                    name: String(values.name),
                    description: String(values.description || ""),
                    status: "empty",
                    application_count: 0,
                    service_count: 0,
                    environments: [env],
                  },
                ],
                totals: {
                  ...old.overview.totals,
                  projects: old.overview.totals.projects + 1,
                  environments: old.overview.totals.environments + 1,
                },
              },
            };
          }
          if (kind === "deploy") {
            const next = structuredClone(old);
            for (const entry of next.draft.entries) {
              const v = entry.after as Record<string, unknown>;
              if (entry.op === "variable.set") {
                next.variables = next.variables.filter(
                  (x) => x.key !== entry.key,
                );
                next.variables.push({
                  key: entry.key,
                  value: v.secret ? null : String(v.value),
                  secret: Boolean(v.secret),
                  updated_at: new Date().toISOString(),
                });
              }
              if (entry.op === "app.create") {
                const id = "app-" + entry.id;
                next.canvas.applications.push({
                  id,
                  name: String(v.name),
                  status: "running",
                  environment_id: environmentId,
                });
                next.canvas.nodes.push({
                  id: "service:" + id,
                  type: "service",
                  ref_id: id,
                  label: String(v.name),
                  sublabel: "Application",
                  icon: "code",
                  live: true,
                  staged_op: null,
                  position: null,
                });
              }
              if (entry.op === "database.create") {
                const id = "db-" + entry.id;
                next.canvas.services.push({
                  id,
                  name: String(v.name),
                  provider: String(v.provider),
                  status: "ready",
                  backup_count: 0,
                });
                next.canvas.nodes.push({
                  id: "database:" + id,
                  type: "database",
                  ref_id: id,
                  label: String(v.name),
                  sublabel: String(v.provider),
                  icon: "database",
                  live: true,
                  staged_op: null,
                  position: null,
                });
              }
              if (entry.op === "domain.add") {
                const app = next.canvas.applications.find(
                  (a) => a.id === v.app_id,
                );
                if (app) app.route = { host: String(v.host), tls: "ready" };
              }
            }
            next.deployments.unshift({
              id: "deploy-" + Date.now(),
              service_id: "",
              service_name: "Environment changes",
              kind: "change_set",
              status: "ready",
              phase: "Deployment complete",
              progress: 100,
              commit: null,
              created_at: new Date().toISOString(),
              duration_ms: 42000,
              steps: [
                { name: "Apply changes", status: "ready" },
                { name: "Health check", status: "ready" },
              ],
            });
            next.draft = {
              revision: next.draft.revision + 1,
              count: 0,
              entries: [],
            };
            return next;
          }
          const entry = {
            id: "change-" + Date.now(),
            target: {
              type: kind,
              name: String(values.name || values.key || values.host),
            },
            op:
              kind === "app"
                ? "app.create"
                : kind === "database"
                  ? "database.create"
                  : kind === "variable"
                    ? "variable.set"
                    : "domain.add",
            key: String(values.key || ""),
            summary:
              kind === "variable"
                ? `Update ${values.key}`
                : kind === "domain"
                  ? `Add ${values.host}`
                  : `Create ${values.name}`,
            stale: false,
            effects: kind === "variable" ? ["restart"] : ["create"],
            state: "pending",
            after: {
              ...values,
              ...(values.secret ? { value: "[masked]" } : {}),
            },
          };
          return {
            ...old,
            draft: {
              revision: old.draft.revision + 1,
              count: old.draft.count + 1,
              entries: [...old.draft.entries, entry],
            },
          };
        });
      } else {
        const base = `/v1/environments/${segment(environmentId)}`;
        if (kind === "project") {
          await api(
            `/v1/workspaces/${segment(identity.workspace_id)}/projects`,
            {
              method: "POST",
              body: {
                name: values.name,
                description: values.description,
                environment: { name: "production", type: "production" },
              },
            },
          );
          const { data } = await loadAccount();
          setOverview(data);
        }
        if (kind === "app")
          await api(base + "/applications", {
            method: "POST",
            body: {
              name: values.name,
              repo: values.repo,
              port: Number(values.port || 3000),
            },
          });
        if (kind === "database")
          await api(base + "/services", {
            method: "POST",
            body: {
              name: values.name,
              provider: values.provider,
              capability: "provision",
              parameters: {
                ...(values.provider !== "redis"
                  ? {
                      version: String(values.version),
                      database: String(
                        values.database || values.name,
                      ).replaceAll("-", "_"),
                    }
                  : {}),
                storage: String(values.storage || "20Gi"),
              },
            },
          });
        if (kind === "variable")
          await api(base + "/variables/" + segment(String(values.key)), {
            method: "PUT",
            body: { value: values.value, secret: values.secret === true },
          });
        if (kind === "domain")
          await api(
            `/v1/applications/${segment(String(values.app_id))}/route`,
            { method: "PUT", body: { host: values.host } },
          );
        if (kind === "deploy")
          await api(base + "/changes/deploy", {
            method: "POST",
            body: { revision: draft.revision },
          });
        if (kind === "discard")
          await api(base + "/changes", { method: "DELETE" });
        refresh((n) => n + 1);
      }
      setNotice(
        kind === "deploy"
          ? mode === "demo"
            ? "Demo deployment completed."
            : "Deployment accepted. Follow its progress in Deployments."
          : kind === "discard"
            ? "Pending changes discarded."
            : kind === "project"
              ? "Project created."
              : "Change staged. Review it before deploying.",
      );
    } catch (e) {
      setError((e as Error).message);
      throw e;
    } finally {
      setBusy(false);
    }
  }
  async function loadLogs(
    appId: string,
    query: string,
    level: string,
    signal?: AbortSignal,
  ) {
    if (mode === "demo")
      return demo.logs.filter(
        (l) =>
          (!level || l.level === level) &&
          l.message.toLowerCase().includes(query.toLowerCase()),
      );
    return (
      await api<Page<LogLine>>(
        `/v1/applications/${segment(appId)}/logs?tail=200${query ? "&q=" + encodeURIComponent(query) : ""}${level ? "&level=" + encodeURIComponent(level) : ""}`,
        { signal },
      )
    ).items;
  }
  async function moreDeployments() {
    if (!nextPage || mode !== "live") return;
    setBusy(true);
    try {
      const p = await api<Page<Deployment>>(
        `/v1/environments/${segment(environmentId)}/deployments?page_size=50&page_token=${encodeURIComponent(nextPage)}`,
      );
      setDeployments((x) => [...x, ...p.items]);
      setNextPage(p.next_page_token || null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return {
    mode,
    overview,
    identity,
    workspaces,
    project,
    environment,
    projectId,
    environmentId,
    canvas,
    draft,
    deployments,
    variables,
    alerts,
    loading,
    busy,
    error,
    notice,
    canWrite,
    canDeploy,
    canManageResources,
    nextPage,
    selectProject,
    setEnvironmentId,
    connect,
    disconnect,
    switchWorkspace,
    act,
    loadLogs,
    moreDeployments,
    refresh: () => refresh((n) => n + 1),
    clearNotice: () => setNotice(""),
    setError,
  };
}
