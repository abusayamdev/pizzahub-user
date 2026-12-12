"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, LoaderCircle, Search } from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface UsersResponse {
  success: boolean;
  data?: {
    users: SessionUser[];
    pagination: {
      currentPage: number;
      perPage: number;
      totalUsers: number;
      totalPages: number;
    };
  };
  message?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (roleFilter) params.set("role", roleFilter);

      try {
        const { status, json } = await api.get<UsersResponse>(
          `/api/admin/users?${params.toString()}`,
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load users.");
          setUsers([]);
          return;
        }
        setUsers(json?.data?.users ?? []);
        setTotalPages(json?.data?.pagination?.totalPages ?? 1);
      } catch {
        if (!cancelled) {
          setError("Could not load users.");
          setUsers([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, roleFilter]);

  const toggleBlock = async (user: SessionUser) => {
    const nextBlocked = !user.isBlocked;
    setBusyId(user.id);
    try {
      const { status, json } = await api.patch<{
        success: boolean;
        message?: string;
        data?: { user: SessionUser };
      }>(`/api/admin/users/${user.id}/status`, { isBlocked: nextBlocked });

      if (status === 200 && json?.data?.user) {
        toast.success(json.message || "User updated.");
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? json.data!.user : u)),
        );
      } else {
        toast.error(json?.message || "Could not update this user.");
      }
    } catch {
      toast.error("Could not update this user.");
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (user: SessionUser, role: string) => {
    setBusyId(user.id);
    try {
      const { status, json } = await api.patch<{
        success: boolean;
        message?: string;
        data?: { user: SessionUser };
      }>(`/api/admin/users/${user.id}/role`, { role });

      if (status === 200 && json?.data?.user) {
        toast.success("Role updated successfully.");
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? json.data!.user : u)),
        );
      } else {
        toast.error(json?.message || "Could not update role.");
      }
    } catch {
      toast.error("Could not update role.");
    } finally {
      setBusyId(null);
    }
  };

  const selectClassName =
    "h-10 rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 outline-none focus:border-brand dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Search, filter and manage platform accounts.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email…"
            className="h-11 pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className={selectClassName}
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : users.length === 0 ? (
        <p className="rounded-3xl border border-orange-200 bg-white px-6 py-12 text-center text-sm font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          No users match your search.
        </p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:p-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name}
                      className="size-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-brand">
                      {user.name?.trim().charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-extrabold text-stone-900 dark:text-white">
                      {user.name}
                      {user.businessName && (
                        <span className="ml-2 text-xs font-semibold text-stone-500">
                          ({user.businessName})
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                    <p className="mt-0.5 text-[11px] text-stone-400">
                      Joined{" "}
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={user.role} />
                  {user.subscriptionPlan && (
                    <StatusBadge status={user.subscriptionPlan} />
                  )}
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      user.isBlocked
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {user.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {user.role !== "admin" ? (
                    <>
                      <select
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(e) => void changeRole(user, e.target.value)}
                        className={selectClassName}
                        aria-label={`Change role for ${user.name}`}
                      >
                        <option value="customer">Customer</option>
                        <option value="vendor">Vendor</option>
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === user.id}
                        onClick={() => void toggleBlock(user)}
                        className={`rounded-full font-bold ${
                          user.isBlocked
                            ? "border-green-300 text-green-700 hover:bg-green-50 hover:text-green-700"
                            : "border-red-300 text-red-600 hover:bg-red-50 hover:text-red-600"
                        }`}
                      >
                        {busyId === user.id ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : user.isBlocked ? (
                          "Unblock"
                        ) : (
                          "Block"
                        )}
                      </Button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-stone-400">
                      Protected admin account
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-full"
          >
            <ChevronLeft size={16} className="mr-1" />
            Previous
          </Button>
          <span className="text-sm font-bold text-stone-600 dark:text-stone-300">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-full"
          >
            Next
            <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
