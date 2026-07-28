const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/v1";
const TOKEN_KEY = "duts_saas_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getTenantSlug(): string | null {
  const params = new URLSearchParams(window.location.search);
  if (params.get("tenant")) return params.get("tenant");
  const host = window.location.hostname;
  if (host.endsWith(".localhost")) return host.replace(".localhost", "");
  const platformDomain = import.meta.env.VITE_PLATFORM_DOMAIN ?? "duts.com";
  if (host.endsWith(`.${platformDomain}`) && host !== `app.${platformDomain}`) {
    return host.replace(`.${platformDomain}`, "");
  }
  return null;
}

export function isTenantSite(): boolean {
  return getTenantSlug() !== null;
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
  opts?: { tenant?: boolean; auth?: boolean }
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>)
  };

  if (opts?.auth !== false) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  if (opts?.tenant) {
    const slug = getTenantSlug();
    if (slug) headers["X-Tenant-Slug"] = slug;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? body.error ?? `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export { API_URL };
