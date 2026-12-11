export type Profile = {
  name: string;
  email: string;
  avatar_url?: string;
  two_factor_enabled: boolean;
  email_verified?: boolean;
  preferences?: { theme?: string };
};
export type Session = {
  id: string;
  client: string;
  current: boolean;
  last_seen_at: string;
  user_agent?: string;
  ip?: string;
};
export type AuthResult = {
  authenticated?: boolean;
  two_factor_required?: boolean;
  challenge_id?: string;
  verification_required?: boolean;
};
export type AccountAdapter = {
  mode: "demo" | "connected";
  capabilities: {
    profile: boolean;
    sessions: boolean;
    mfa: boolean;
    notifications: boolean;
    billing: boolean;
    deleteAccount: boolean;
  };
  call<T = Record<string, unknown>>(
    action: string,
    data?: Record<string, unknown>,
  ): Promise<T>;
};
export function createHttpAccountAdapter(
  endpoint = "/api/account",
): AccountAdapter {
  if (
    !endpoint.startsWith("/api/") ||
    endpoint.includes("..") ||
    endpoint.includes("?")
  )
    throw new Error("Use a same-origin /api/ account endpoint.");
  return {
    mode: "connected",
    capabilities: {
      profile: true,
      sessions: true,
      mfa: true,
      notifications: false,
      billing: false,
      deleteAccount: false,
    },
    async call<T>(action: string, data: Record<string, unknown> = {}) {
      const response = await fetch(
        `${endpoint}/${encodeURIComponent(action)}`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(20000),
        },
      );
      const result = await response
        .json()
        .catch(() => ({
          error: {
            message: "The account service returned an invalid response.",
          },
        }));
      if (!response.ok)
        throw new Error(
          result.error?.message ||
            `Account service unavailable (${response.status}).`,
        );
      return result as T;
    },
  };
}
export function createDflowAccountAdapter(): AccountAdapter {
  const paths: Record<string, [string, string]> = {
    signIn: ["POST", "/session"],
    signUp: ["POST", "/session/register"],
    forgot: ["POST", "/session/forgot"],
    reset: ["POST", "/session/reset"],
    verify: ["POST", "/session/verify"],
    resend: ["POST", "/session/verify/resend"],
    challenge: ["POST", "/session/challenge"],
    signOut: ["DELETE", "/session"],
    profile: ["GET", "/v1/me"],
    saveProfile: ["PATCH", "/v1/me"],
    sessions: ["GET", "/v1/sessions"],
    revokeOthers: ["POST", "/v1/sessions/revoke-others"],
    mfaSetup: ["POST", "/v1/auth/2fa/setup"],
    mfaVerify: ["POST", "/v1/auth/2fa/verify"],
    mfaDisable: ["DELETE", "/v1/auth/2fa"],
  };
  return {
    mode: "connected",
    capabilities: {
      profile: true,
      sessions: true,
      mfa: true,
      notifications: false,
      billing: false,
      deleteAccount: false,
    },
    async call<T>(action: string, data: Record<string, unknown> = {}) {
      const spec =
        action === "revokeSession"
          ? ["DELETE", `/v1/sessions/${encodeURIComponent(String(data.id))}`]
          : paths[action];
      if (!spec)
        throw new Error(
          "This operation is not supported by the configured dflow API.",
        );
      const [method, path] = spec;
      const payload = action === "revokeOthers" ? {confirmation:"yes"} : action === "mfaDisable" && !/^\d{6}$/.test(String(data.code)) ? {recovery_code:data.code} : data;
      const request = () =>
        fetch("/api" + path, {
          method,
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          ...(method === "GET" ? {} : { body: JSON.stringify(payload) }),
          signal: AbortSignal.timeout(20000),
        });
      let r = await request();
      if (r.status === 401 && path.startsWith("/v1/")) {
        const refresh = await fetch("/api/session/refresh", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{}",
        });
        if (refresh.ok) r = await request();
      }
      if (r.status === 204) return {} as T;
      const result = await r
        .json()
        .catch(() => ({
          error: { message: "The API returned an invalid response." },
        }));
      if (!r.ok)
        throw new Error(
          result.error?.message || `Request failed (${r.status}).`,
        );
      return result as T;
    },
  };
}
export const demoAdapter: AccountAdapter = {
  mode: "demo",
  capabilities: {
    profile: true,
    sessions: true,
    mfa: true,
    notifications: true,
    billing: true,
    deleteAccount: true,
  },
  async call<T>() {
    return {} as T;
  },
};
