import type { Page } from "./types";
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code = "",
    public requestId = "",
  ) {
    super(message);
  }
}
let refreshing: Promise<Response> | null = null;
export async function api<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    signal?: AbortSignal;
    retry?: boolean;
  } = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(25000);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;
  const send = () =>
    fetch("/api" + path, {
      method: options.method || "GET",
      headers: {
        accept: "application/json",
        ...(options.body === undefined
          ? {}
          : { "content-type": "application/json" }),
      },
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  let response: Response;
  try {
    response = await send();
  } catch (e) {
    if (options.signal?.aborted) throw e;
    throw new ApiError("Unable to reach the dashboard API. Try again.", 0);
  }
  if (
    response.status === 401 &&
    path.startsWith("/v1/") &&
    options.retry !== false
  ) {
    refreshing ??= fetch("/api/session/refresh", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      credentials: "same-origin",
    }).finally(() => {
      refreshing = null;
    });
    if ((await refreshing).ok) response = await send();
  }
  if (response.status === 204) return null as T;
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(
      data?.error?.message || `Request failed (${response.status}).`,
      response.status,
      data?.error?.code,
      data?.error?.request_id,
    );
  return data as T;
}
export const segment = (id: string) => encodeURIComponent(id);
export async function allPages<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const items: T[] = [];
  let token: string | undefined;
  for (let page = 0; page < 20; page++) {
    const data = await api<Page<T>>(
      path +
        (path.includes("?") ? "&" : "?") +
        "page_size=100" +
        (token ? "&page_token=" + encodeURIComponent(token) : ""),
      { signal },
    );
    items.push(...data.items);
    token = data.next_page_token || undefined;
    if (!token) return items;
  }
  throw new ApiError(
    "This list is too large for this starter. Add cursor-based pagination before loading more.",
    413,
  );
}
