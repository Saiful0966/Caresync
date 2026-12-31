export async function getTokenFromClient(): Promise<string | null> {
  try {
    // Better Auth JWT plugin endpoint (requires active session cookie)
    const res = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { token?: string } | null;
    return typeof data?.token === "string" && data.token ? data.token : null;
  } catch {
    return null;
  }
}

export async function authFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getTokenFromClient();
  const headers = new Headers(init.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, { ...init, headers });
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

export async function fetchMyAppointments() {
  const res = await authFetch(`${API_URL}/appointments`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to load appointments (${res.status})`);
  }
  return res.json();
}
