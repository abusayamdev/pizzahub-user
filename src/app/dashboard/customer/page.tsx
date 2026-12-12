"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, Clock3, CheckCircle2, XCircle, Ban } from "lucide-react";

import { api } from "@/lib/api";
import SimpleChart from "@/components/dashboard/simple-chart";
import { Skeleton } from "@/components/ui/skeleton";

interface CustomerStats {
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  cancelledOrders: number;
}

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<{
          data?: CustomerStats;
          message?: string;
        }>("/api/customer/stats");
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load your dashboard.");
          return;
        }
        setStats(json?.data ?? null);
      } catch {
        if (!cancelled) setError("Could not load your dashboard.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
        {error || "No statistics available."}
      </p>
    );
  }

  const cards = [
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag },
    { label: "Pending", value: stats.pendingOrders, icon: Clock3 },
    { label: "Accepted", value: stats.acceptedOrders, icon: CheckCircle2 },
    { label: "Rejected", value: stats.rejectedOrders, icon: XCircle },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Customer Overview
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Your pizza journey so far.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex size-11 items-center justify-center rounded-2xl bg-orange-100 text-brand">
                <Icon size={22} />
              </div>
              <p className="mt-4 text-3xl font-black text-stone-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-stone-500">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      <SimpleChart
        title="Order Status Breakdown"
        data={[
          { label: "Pending", value: stats.pendingOrders },
          { label: "Accepted", value: stats.acceptedOrders },
          { label: "Rejected", value: stats.rejectedOrders },
          { label: "Cancelled", value: stats.cancelledOrders },
        ]}
      />

      <p className="flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
        <Ban size={15} className="text-brand" />
        You can cancel an order only while it is still pending.
      </p>
    </div>
  );
}
