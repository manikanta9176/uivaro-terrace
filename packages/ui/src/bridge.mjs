// Server-only dflow bridge. Never import this module into a browser component.
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
const COOKIE = "uivaro_session";
const routes = [
  ["PATCH", /^\/v1\/me$/],
  ["GET", /^\/v1\/sessions$/],
  ["DELETE", /^\/v1\/sessions\/[^/]+$/],
  ["POST", /^\/v1\/sessions\/revoke-others$/],
  ["POST", /^\/v1\/auth\/2fa\/(setup|verify)$/],
  ["DELETE", /^\/v1\/auth\/2fa$/],
  ["GET", /^\/v1\/(whoami|me|workspaces)$/],
  ["GET", /^\/v1\/workspaces\/[^/]+\/(overview|home|alerts|projects|members)$/],
  ["POST", /^\/v1\/workspaces\/[^/]+\/projects$/],
  ["GET", /^\/v1\/projects\/[^/]+\/environments$/],
  ["POST", /^\/v1\/projects\/[^/]+\/environments$/],
  [
    "GET",
    /^\/v1\/environments\/[^/]+\/(canvas|changes|applications|services|deployments|variables|domains|usage)$/,
  ],
  [
    "POST",
    /^\/v1\/environments\/[^/]+\/(applications|services|changes\/deploy)$/,
  ],
  ["DELETE", /^\/v1\/environments\/[^/]+\/changes$/],
  ["PUT", /^\/v1\/environments\/[^/]+\/variables\/[^/]+$/],
  ["GET", /^\/v1\/applications\/[^/]+\/(logs|route|metrics|env)$/],
  ["PUT", /^\/v1\/applications\/[^/]+\/route$/],
  ["GET", /^\/v1\/deployments\/[^/]+$/],
  ["GET", /^\/v1\/services\/[^/]+\/backups$/],
];
const json = (value, status = 200, headers = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...headers,
    },
  });
const failure = (status, message, code = "bridge_error") =>
  json({ error: { message, code } }, status);
export function allowed(method, path) {
  return (
    !/%|\\|\.\./.test(path) &&
    routes.some(([m, re]) => m === method && re.test(path))
  );
}
function key(secret) {
  return createHash("sha256").update(secret).digest();
}
export function seal(value, secret) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key(secret), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(value)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}
export function unseal(value, secret) {
  try {
    const b = Buffer.from(value, "base64url");
    const cipher = createDecipheriv(
      "aes-256-gcm",
      key(secret),
      b.subarray(0, 12),
    );
    cipher.setAuthTag(b.subarray(12, 28));
    const data = JSON.parse(
      Buffer.concat([cipher.update(b.subarray(28)), cipher.final()]).toString(),
    );
    return data.until > Date.now() ? data : null;
  } catch {
    return null;
  }
}
function cookie(value, secure, maxAge = 604800) {
  return `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
export function createBridge({
  apiUrl,
  sessionSecret,
  publicOrigin,
  fetcher = fetch,
  demoOnly = false,
} = {}) {
  const configured = Boolean(
    apiUrl && sessionSecret && sessionSecret.length >= 32,
  );
  let base;
  try {
    base = new URL(apiUrl);
    if (
      base.protocol !== "https:" &&
      !(
        base.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)
      )
    )
      throw new Error("HTTPS required");
    if (base.username || base.password || base.search || base.hash)
      throw new Error("Invalid API URL");
  } catch {
    base = null;
  }
  return async function bridge(request) {
    const url = new URL(request.url),
      path = url.pathname.replace(/^\/api/, "");
    const secure = url.protocol === "https:";
    if (demoOnly)
      return path === "/session" && request.method === "GET"
        ? json({ configured: false, authenticated: false, demoOnly: true })
        : failure(
            403,
            "This public demo does not connect to account or infrastructure services.",
            "demo_only",
          );
    if (
      request.method === "GET" &&
      path === "/session" &&
      (!configured || !base)
    )
      return json({ configured: false, authenticated: false });
    if (!configured || !base)
      return failure(
        503,
        "Connected mode needs DFLOW_API_URL and UIVARO_SESSION_SECRET on the server.",
        "not_configured",
      );
    if (!["GET", "HEAD"].includes(request.method)) {
      const origin = request.headers.get("origin");
      if (!origin || origin !== (publicOrigin || url.origin))
        return failure(
          403,
          "Request origin does not match this dashboard.",
          "origin_mismatch",
        );
      if (
        request.method !== "DELETE" &&
        !request.headers.get("content-type")?.includes("application/json")
      )
        return failure(415, "Send application/json.");
    }
    const raw = request.headers
      .get("cookie")
      ?.split(";")
      .map((x) => x.trim())
      .find((x) => x.startsWith(COOKIE + "="))
      ?.slice(COOKIE.length + 1);
    const session = raw ? unseal(raw, sessionSecret) : null;
    const upstream = async (method, target, body, token) => {
      const response = await fetcher(new URL(target, base.origin), {
        method,
        headers: {
          accept: "application/json",
          ...(body === undefined ? {} : { "content-type": "application/json" }),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
        redirect: "error",
        cache: "no-store",
      });
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = {
          error: {
            code: "upstream_response",
            message: "The API returned an unexpected response.",
          },
        };
      }
      return { status: response.status, data };
    };
    const save = async (data) => {
      if (data.two_factor_required)
        return json({
          authenticated: false,
          two_factor_required: true,
          challenge_id: data.challenge_id,
        });
      if (!data.access_token || !data.refresh_token)
        return failure(
          401,
          "The API did not issue a session. Verify your account before signing in.",
          "session_required",
        );
      const value = seal(
        {
          access: data.access_token,
          refresh: data.refresh_token,
          until: Date.now() + 604800000,
        },
        sessionSecret,
      );
      if (value.length > 3800)
        return failure(
          502,
          "The upstream session is too large for the cookie transport.",
        );
      return json(
        {
          authenticated: true,
          workspace_id: data.workspace_id || "",
          email: data.email || "",
        },
        200,
        { "set-cookie": cookie(value, secure) },
      );
    };
    try {
      let body;
      if (!["GET", "HEAD"].includes(request.method)) {
        const text = await request.text();
        if (text.length > 65536) return failure(413, "Request is too large.");
        try {
          body = text ? JSON.parse(text) : {};
        } catch {
          return failure(400, "Invalid JSON.");
        }
      }
      const publicAuth = {
        "/session/register": [
          "/v1/auth/register",
          ["email", "password", "invite_code", "accept_terms"],
        ],
        "/session/forgot": ["/v1/auth/forgot", ["email"]],
        "/session/reset": ["/v1/auth/reset", ["token", "password"]],
        "/session/verify": ["/v1/auth/verify", ["token"]],
        "/session/verify/resend": ["/v1/auth/verify/resend", ["email"]],
      };
      if (request.method === "POST" && publicAuth[path]) {
        const [target, fields] = publicAuth[path];
        const payload = Object.fromEntries(
          fields.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]),
        );
        const r = await upstream("POST", target, payload);
        if (path === "/session/register" && r.status >= 200 && r.status < 300) {
          if (r.data?.access_token && r.data?.refresh_token)
            return save(r.data);
          return json(
            {
              authenticated: false,
              verification_required: true,
              retry_after_s: r.data?.retry_after_s || 60,
            },
            r.status,
          );
        }
        return json(r.data, r.status);
      }
      if (path === "/session" && request.method === "POST") {
        if (typeof body.email !== "string" || typeof body.password !== "string")
          return failure(400, "Email and password are required.");
        const r = await upstream("POST", "/v1/auth/login", {
          email: body.email,
          password: body.password,
          accept_terms: body.accept_terms === true,
        });
        return r.status === 200 ? save(r.data) : json(r.data, r.status);
      }
      if (path === "/session/challenge" && request.method === "POST") {
        if (
          typeof body.challenge_id !== "string" ||
          typeof body.code !== "string"
        )
          return failure(400, "Challenge and code are required.");
        const r = await upstream("POST", "/v1/auth/2fa/challenge", {
          challenge_id: body.challenge_id,
          code: body.code,
        });
        return r.status === 200 ? save(r.data) : json(r.data, r.status);
      }
      if (path === "/session" && request.method === "DELETE") {
        if (session)
          await upstream("POST", "/v1/auth/logout", {
            refresh_token: session.refresh,
          }).catch(() => {});
        return json({ authenticated: false }, 200, {
          "set-cookie": cookie("", secure, 0),
        });
      }
      if (!session)
        return failure(
          401,
          "Sign in to connect your workspace.",
          "session_required",
        );
      if (path === "/session" && request.method === "GET") {
        const r = await upstream(
          "GET",
          "/v1/whoami",
          undefined,
          session.access,
        );
        return r.status === 200
          ? json({ configured: true, authenticated: true, ...r.data })
          : json(r.data, r.status);
      }
      if (path === "/session/refresh" && request.method === "POST") {
        const r = await upstream("POST", "/v1/auth/refresh", {
          refresh_token: session.refresh,
        });
        return r.status === 200
          ? save(r.data)
          : json(r.data, r.status, { "set-cookie": cookie("", secure, 0) });
      }
      if (path === "/session/workspace" && request.method === "POST") {
        if (typeof body.workspace_id !== "string" || !body.workspace_id)
          return failure(400, "Choose a workspace.");
        const r = await upstream("POST", "/v1/auth/workspace", {
          refresh_token: session.refresh,
          workspace_id: body.workspace_id,
        });
        return r.status === 200 ? save(r.data) : json(r.data, r.status);
      }
      if (body?.trust_skip === true)
        return failure(400, "Trust-skip is not available in this dashboard.");
      if (!allowed(request.method, path))
        return failure(
          404,
          "This API operation is not part of this template.",
          "route_not_supported",
        );
      if (
        url.searchParams.has("trust_skip") ||
        url.searchParams.has("reveal") ||
        url.searchParams.get("follow") === "true"
      )
        return failure(
          400,
          "This dashboard uses staged writes and bounded reads.",
        );
      // Whitelist query keys rather than forwarding arbitrary upstream options.
      const query = new URLSearchParams();
      for (const name of [
        "page_size",
        "page_token",
        "days",
        "status",
        "status_group",
        "app_id",
        "tail",
        "level",
        "q",
        "since",
        "until",
        "before",
        "after",
        "window",
      ])
        for (const value of url.searchParams.getAll(name))
          query.append(name, value);
      const r = await upstream(
        request.method,
        path + (query.size ? "?" + query : ""),
        body,
        session.access,
      );
      if (r.status === 204)
        return new Response(null, {
          status: 204,
          headers: { "cache-control": "no-store" },
        });
      return json(r.data, r.status);
    } catch {
      return failure(
        502,
        "The API could not be reached. Check its address and try again.",
        "upstream_unavailable",
      );
    }
  };
}
export const bridge = (request) =>
  createBridge({
    demoOnly: process.env.UIVARO_DEMO_ONLY !== "false",
    apiUrl: process.env.DFLOW_API_URL,
    sessionSecret: process.env.UIVARO_SESSION_SECRET,
    publicOrigin: process.env.UIVARO_PUBLIC_ORIGIN,
  })(request);
