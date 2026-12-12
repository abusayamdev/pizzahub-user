"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminMenuResponse {
  success: boolean;
  data?: {
    items: MenuItem[];
    pagination: {
      currentPage: number;
      perPage: number;
      totalItems: number;
      totalPages: number;
    };
  };
  message?: string;
}

const FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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
      if (filter) params.set("status", filter);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      try {
        const { status, json } = await api.get<AdminMenuResponse>(
          `/api/admin/menu?${params.toString()}`,
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load menu items.");
          setItems([]);
          return;
        }
        setItems(json?.data?.items ?? []);
        setTotalPages(json?.data?.pagination?.totalPages ?? 1);
      } catch {
        if (!cancelled) {
          setError("Could not load menu items.");
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, filter, debouncedSearch]);

  const patchItem = async (
    itemId: string,
    action: "approve" | "reject",
    body: Record<string, string> = {},
  ) => {
    setBusyId(itemId);
    try {
      const { status, json } = await api.patch<{
        success: boolean;
        message?: string;
        data?: { item: MenuItem };
      }>(`/api/admin/menu/${itemId}/${action}`, body);

      if (status === 200 && json?.data?.item) {
        toast.success(json.message || "Menu item updated.");
        setItems((prev) =>
          prev
            .map((item) => (item.id === itemId ? json.data!.item : item))
            .filter((item) => !filter || item.status === filter),
        );
      } else {
        toast.error(json?.message || "Could not update this item.");
      }
    } catch {
      toast.error("Could not update this item.");
    } finally {
      setBusyId(null);
      setRejectingId(null);
      setRejectReason("");
    }
  };

  const handleDelete = async (itemId: string) => {
    setBusyId(itemId);
    try {
      const { status, json } = await api.del<{
        success: boolean;
        message?: string;
      }>(`/api/admin/menu/${itemId}`);

      if (status === 200) {
        toast.success("Menu item deleted.");
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      } else {
        toast.error(json?.message || "Could not delete this item.");
      }
    } catch {
      toast.error("Could not delete this item.");
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Manage Menu Items
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Review submissions, approve or reject, and remove inappropriate
          items.
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setFilter(f.value);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                filter === f.value
                  ? "bg-brand text-white"
                  : "border border-stone-300 bg-white text-stone-700 hover:border-brand hover:text-brand dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 lg:max-w-sm">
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
            placeholder="Search name, description, category…"
            className="h-11 pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-orange-200 bg-white px-6 py-12 text-center text-sm font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          No menu items match this filter.
        </p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {items.map((item) => (
              <div key={item.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="size-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-stone-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {item.category} · ৳{Number(item.price).toFixed(2)} ·{" "}
                      {item.location ?? "—"}
                    </p>
                    {item.rejectionReason && item.status === "rejected" && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        Reason: {item.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        item.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-stone-200 text-stone-500"
                      }`}
                    >
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {item.status !== "approved" && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => void patchItem(item.id, "approve")}
                      className="rounded-full bg-green-600 font-bold text-white hover:bg-green-700"
                    >
                      {busyId === item.id ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        "Approve"
                      )}
                    </Button>
                  )}

                  {item.status !== "rejected" &&
                    (rejectingId === item.id ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <Input
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Rejection reason (optional)"
                          className="h-9 w-56"
                        />
                        <Button
                          type="button"
                          size="sm"
                          disabled={busyId === item.id}
                          onClick={() =>
                            void patchItem(item.id, "reject", {
                              reason: rejectReason.trim(),
                            })
                          }
                          className="rounded-full bg-red-600 font-bold text-white hover:bg-red-700"
                        >
                          Confirm Reject
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason("");
                          }}
                        >
                          Cancel
                        </Button>
                      </span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === item.id}
                        onClick={() => setRejectingId(item.id)}
                        className="rounded-full border-red-300 font-bold text-red-600 hover:bg-red-50 hover:text-red-600"
                      >
                        Reject
                      </Button>
                    ))}

                  {confirmDeleteId === item.id ? (
                    <span className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className="rounded-full bg-red-600 font-bold text-white hover:bg-red-700"
                      >
                        {busyId === item.id ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          "Confirm Delete"
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Keep
                      </Button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="flex size-9 items-center justify-center rounded-full border border-stone-200 text-red-500 transition-colors hover:border-red-400 hover:bg-red-50 dark:border-stone-700"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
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
