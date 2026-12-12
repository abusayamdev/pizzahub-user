"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuListResponse {
  success: boolean;
  data?: { items: MenuItem[] };
  message?: string;
}

export default function VendorMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { status, json } = await api.get<MenuListResponse>(
          "/api/vendor/menu?limit=50",
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load your menu items.");
          return;
        }
        setItems(json?.data?.items ?? []);
      } catch {
        if (!cancelled) setError("Could not load your menu items.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async (itemId: string) => {
    setDeletingId(itemId);
    try {
      const { status, json } = await api.del(`/api/vendor/menu/${itemId}`);
      if (status === 200) {
        toast.success("Menu item deleted.");
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      } else {
        toast.error(
          (json as { message?: string } | null)?.message ||
            "Could not delete this item.",
        );
      }
    } catch {
      toast.error("Could not delete this item.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
            My Menu Items
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Items start as pending until an admin approves them.
          </p>
        </div>
        <Link
          href="/dashboard/vendor/menu/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
        >
          <PlusCircle size={17} />
          Add Menu Item
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-orange-200 bg-white px-6 py-14 text-center dark:border-stone-800 dark:bg-stone-900">
          <p className="font-bold text-stone-700 dark:text-stone-200">
            No menu items yet.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Add your first pizza and send it for approval.
          </p>
          <Link
            href="/dashboard/vendor/menu/new"
            className="mt-5 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
          >
            Add Menu Item
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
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
                  <p className="mt-0.5 truncate text-xs text-stone-500">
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

                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/vendor/menu/${item.id}`}
                    className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition-colors hover:border-brand hover:text-brand dark:border-stone-700 dark:text-stone-300"
                    aria-label={`Edit ${item.name}`}
                  >
                    <Pencil size={16} />
                  </Link>

                  {confirmDeleteId === item.id ? (
                    <span className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="rounded-full bg-red-600 font-bold text-white hover:bg-red-700"
                      >
                        {deletingId === item.id ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          "Confirm?"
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
                      className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-red-500 transition-colors hover:border-red-400 hover:bg-red-50 dark:border-stone-700"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
