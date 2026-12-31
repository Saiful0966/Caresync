// export async function getTokenFromClient(): Promise<string | null> {
//   try {
//     // Better Auth JWT plugin endpoint (requires active session cookie)
//     const res = await fetch("/api/auth/token", {
//       method: "GET",
//       credentials: "include",
//       cache: "no-store",
//     });
//     if (!res.ok) return null;
//     const data = (await res.json().catch(() => null)) as { token?: string } | null;
//     return typeof data?.token === "string" && data.token ? data.token : null;
//   } catch {
//     return null;
//   }
// }

// export async function authFetch(
//   input: string,
//   init: RequestInit = {}
// ): Promise<Response> {
//   const token = await getTokenFromClient();
//   const headers = new Headers(init.headers || {});
//   if (token) headers.set("Authorization", `Bearer ${token}`);
//   if (!headers.has("Content-Type") && init.body) {
//     headers.set("Content-Type", "application/json");
//   }
//   return fetch(input, { ...init, headers });
// }

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || ""
// ).replace(/\/+$/, "");

// export async function fetchMyAppointments() {
//   const res = await authFetch(`${API_URL}/appointments`, {
//     method: "GET",
//     credentials: "include",
//     cache: "no-store",
//   });

//   if (!res.ok) {
//     throw new Error(`Failed to load appointments (${res.status})`);
//   }
//   return res.json();
// }











let cachedToken: { value: string; expiresAt: number } | null = null;
let pendingTokenPromise: Promise<string | null> | null = null;

function normalizeToken(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(/^Bearer\s+/i, "").trim();
  return cleaned || null;
}

export async function getTokenFromClient(
  forceRefresh = false
): Promise<string | null> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > now) {
    return cachedToken.value;
  }

  if (pendingTokenPromise) {
    return pendingTokenPromise;
  }

  pendingTokenPromise = (async () => {
    try {
      // Better Auth JWT plugin endpoint (requires active session cookie)
      const res = await fetch("/api/auth/token", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        cachedToken = null;
        return null;
      }

      const data = (await res.json().catch(() => null)) as {
        token?: string;
        accessToken?: string;
        jwt?: string;
      } | null;

      const token = normalizeToken(
        data?.token ?? data?.accessToken ?? data?.jwt
      );
      if (!token) {
        cachedToken = null;
        return null;
      }

      cachedToken = { value: token, expiresAt: now + 30_000 };
      return token;
    } catch {
      cachedToken = null;
      return null;
    } finally {
      pendingTokenPromise = null;
    }
  })();

  return pendingTokenPromise;
}

export async function authFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getTokenFromClient();
  const headers = new Headers(init.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers,
  });
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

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