import type { UserRole } from "@/lib/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

export interface ApiResult<T = unknown> {
  status: number;
  json: T | null;
}

async function request<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  let json: T | null = null;
  try {
    json = (await res.json()) as T;
  } catch {
    json = null;
  }

  return { status: res.status, json };
}

/** Small typed fetch wrapper for the PizzaHub Express API (cookie auth). */
export const api = {
  get<T = unknown>(path: string) {
    return request<T>(path, { method: "GET" });
  },
  post<T = unknown>(path: string, body?: unknown) {
    return request<T>(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  patch<T = unknown>(path: string, body?: unknown) {
    return request<T>(path, {
      method: "PATCH",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  del<T = unknown>(path: string) {
    return request<T>(path, { method: "DELETE" });
  },
};

export function dashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function settingsPathForRole(role?: string | null): string {
  return `${dashboardPathForRole(role)}/settings`;
}

/** Only allow internal relative redirect targets (open-redirect guard). */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export type { UserRole };
