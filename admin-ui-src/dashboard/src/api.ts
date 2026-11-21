// One API client, two transports:
//   - cookie: the dashboard. Paths live under /admin, the Better Auth cookie
//     rides along, and staff "View as" adds X-Impersonate-Agent.
//   - token: the WordPress plugin bundle (src/wp/). Paths live under
//     ${apiBase}/api/v1 with a Bearer site token; never cookies, so the server
//     can answer with CORS `*`.
// Both mount the same server handlers, so callers pass API-relative paths
// ("/agents/<key>/config", "/billing") and stay transport-agnostic.
//
// Components get the client from context (useApi); with no provider they
// fall back to the cookie client, which is what every dashboard screen wants.

import { getContext, setContext } from "svelte";

const IMPERSONATE_KEY = "chatporch:impersonateAgent";

export function getImpersonatedAgent(): string | null {
  try {
    return localStorage.getItem(IMPERSONATE_KEY);
  } catch {
    return null;
  }
}

export function setImpersonatedAgent(agentKey: string | null): void {
  try {
    if (agentKey) localStorage.setItem(IMPERSONATE_KEY, agentKey);
    else localStorage.removeItem(IMPERSONATE_KEY);
  } catch {}
}

// Dashboard-only screens (billing page, team, staff) still call this with a
// full /admin/... path.
export function adminFetch(
  input: string,
  init?: RequestInit,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  const impersonate = getImpersonatedAgent();
  if (impersonate) headers.set("X-Impersonate-Agent", impersonate);
  return fetch(input, {
    ...init,
    credentials: "include",
    headers,
  });
}

export type ApiClient = {
  mode: "cookie" | "token";
  fetch(path: string, init?: RequestInit): Promise<Response>;
  // Trigger-button image: returns the hosted URL. Throws with a display message.
  uploadTriggerImage(agentKey: string, file: File): Promise<string>;
  removeTriggerImage(agentKey: string): Promise<void>;
};

export const cookieClient: ApiClient = {
  mode: "cookie",
  fetch: (path, init) => adminFetch(`/admin${path}`, init),
  // Browser → Cloudinary direct upload, signed by the Worker.
  async uploadTriggerImage(agentKey, file) {
    const sigRes = await this.fetch(agentPath(agentKey, "/trigger-image/sign"), {
      method: "POST",
    });
    if (!sigRes.ok) throw new Error((await readError(sigRes)).error);
    const sig = (await sigRes.json()) as {
      cloudName: string;
      apiKey: string;
      timestamp: number;
      signature: string;
      publicId: string;
      assetFolder: string;
      allowedFormats: string;
    };
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", sig.apiKey);
    fd.append("timestamp", String(sig.timestamp));
    fd.append("signature", sig.signature);
    fd.append("public_id", sig.publicId);
    fd.append("asset_folder", sig.assetFolder);
    fd.append("overwrite", "true");
    fd.append("allowed_formats", sig.allowedFormats);
    const upRes = await fetch(
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
      { method: "POST", body: fd },
    );
    if (!upRes.ok) {
      const body = await upRes.text().catch(() => "");
      throw new Error(`Upload failed: ${body || `HTTP ${upRes.status}`}`);
    }
    return ((await upRes.json()) as { secure_url: string }).secure_url;
  },
  async removeTriggerImage(agentKey) {
    await this.fetch(agentPath(agentKey, "/trigger-image/destroy"), { method: "POST" });
  },
};

export type UnauthorizedReason = "token_invalid" | "site_mismatch";

export type TokenClientOptions = {
  apiBase: string;
  token: string;
  clientVersion: string;
  // Host of the WP home_url; the server rejects a token used from another
  // host (cloned or staging database) with 409 site_mismatch.
  siteHost: string;
  onUnauthorized?: (reason: UnauthorizedReason) => void;
  onUpgradeRequired?: (message: string) => void;
};

export function createTokenClient(opts: TokenClientOptions): ApiClient {
  const base = `${opts.apiBase.replace(/\/+$/, "")}/api/v1`;
  const client: ApiClient = {
    mode: "token",
    async fetch(path, init) {
      const headers = new Headers(init?.headers);
      headers.set("Authorization", `Bearer ${opts.token}`);
      headers.set("X-Chatporch-Client", opts.clientVersion);
      headers.set("X-Chatporch-Site", opts.siteHost);
      const res = await fetch(`${base}${path}`, {
        ...init,
        credentials: "omit",
        headers,
      });
      if (res.status === 401) {
        opts.onUnauthorized?.("token_invalid");
      } else if (res.status === 409 || res.status === 426) {
        const err = await readError(res.clone());
        if (err.code === "site_mismatch") opts.onUnauthorized?.("site_mismatch");
        if (err.code === "upgrade_required") opts.onUpgradeRequired?.(err.error);
      }
      return res;
    },
    // The Worker stores the image, so the host can change without a
    // contract change.
    async uploadTriggerImage(agentKey, file) {
      const body = new FormData();
      body.append("file", file);
      const res = await client.fetch(agentPath(agentKey, "/trigger-image"), {
        method: "POST",
        body,
      });
      if (!res.ok) throw new Error((await readError(res)).error);
      return ((await res.json()) as { url: string }).url;
    },
    async removeTriggerImage(agentKey) {
      await client.fetch(agentPath(agentKey, "/trigger-image"), { method: "DELETE" });
    },
  };
  return client;
}

const API_KEY = Symbol("chatporch-api");

export function provideApi(client: ApiClient): void {
  setContext(API_KEY, client);
}

// Call during component init (it reads Svelte context).
export function useApi(): ApiClient {
  return getContext<ApiClient | undefined>(API_KEY) ?? cookieClient;
}

export function agentPath(agentKey: string, rest = ""): string {
  return `/agents/${encodeURIComponent(agentKey)}${rest}`;
}

// Non-2xx bodies are `{ error, code? }`.
export async function readError(
  res: Response,
): Promise<{ error: string; code: string | null }> {
  const body = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
  };
  return { error: body.error ?? `HTTP ${res.status}`, code: body.code ?? null };
}

// A plain <a href> can't carry a Bearer token, so downloads go fetch → blob.
// Cross-origin (token mode) the filename header is only readable when the
// server lists it in Access-Control-Expose-Headers; otherwise fallbackName.
export async function downloadFile(
  api: ApiClient,
  path: string,
  fallbackName: string,
): Promise<void> {
  const res = await api.fetch(path);
  if (!res.ok) throw new Error((await readError(res)).error);
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const name = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
