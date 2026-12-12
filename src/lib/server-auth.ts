import { cookies } from "next/headers";

import { API_BASE_URL } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

export interface ServerSession {
  session: unknown;
  user: SessionUser;
}

/**
 * Resolve the BetterAuth session on the server by forwarding the request
 * cookies to the Express auth server. Used by dashboard layouts as the
 * route guard (no flash-of-login for already signed-in users on reload).
 */
export async function getServerSession(): Promise<ServerSession | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  if (!cookieHeader) {
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as ServerSession | null;
    return data?.user ? data : null;
  } catch {
    return null;
  }
}
