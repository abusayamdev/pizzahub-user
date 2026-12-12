"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import MenuCard from "@/components/menu-card";
import { Skeleton } from "@/components/ui/skeleton";

interface FavoritesResponse {
  success: boolean;
  data?: { items: MenuItem[] };
  message?: string;
}

export default function CustomerFavoritesPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<FavoritesResponse>(
          "/api/customer/favorites?limit=50",
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load your favorites.");
          return;
        }
        setItems(json?.data?.items ?? []);
      } catch {
        if (!cancelled) setError("Could not load your favorites.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          My Favorites
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Pizzas you saved for later cravings.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[380px] rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-orange-200 bg-white px-6 py-14 text-center dark:border-stone-800 dark:bg-stone-900">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-orange-100 text-brand">
            <Heart size={26} />
          </div>
          <p className="mt-4 font-bold text-stone-700 dark:text-stone-200">
            No favorites yet.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Tap “Add to Favorites” on any pizza to save it here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
