"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UtensilsCrossed,
  BadgeCheck,
  ShoppingBag,
  CheckCircle2,
  Crown,
} from "lucide-react";

import { api } from "@/lib/api";
import SimpleChart from "@/components/dashboard/simple-chart";
import { Skeleton } from "@/components/ui/skeleton";

interface VendorStats {
  totalMenuItems: number;
  activeMenuItems: number;
  pendingMenuItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  subscriptionPlan: string;
  subscriptionExpiresAt: string | null;
  isPremium: boolean;
}

export default function VendorOverviewPage() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<{
          data?: VendorStats;
          message?: string;
        }>("/api/vendor/stats");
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
    { label: "Total Menu Items", value: stats.totalMenuItems, icon: UtensilsCrossed },
    { label: "Active Menu Items", value: stats.activeMenuItems, icon: BadgeCheck },
    { label: "Pending Orders", value: stats.pendingOrders, icon: ShoppingBag },
    { label: "Accepted Orders", value: stats.acceptedOrders, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Vendor Overview
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Your restaurant at a glance.
        </p>
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5 ${
          stats.isPremium
            ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40"
            : "border-orange-100 bg-white dark:border-stone-800 dark:bg-stone-900"
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex size-11 items-center justify-center rounded-full ${
              stats.isPremium
                ? "bg-amber-500 text-white"
                : "bg-orange-100 text-brand"
            }`}
          >
            <Crown size={22} />
          </span>
          <div>
            <p className="font-extrabold capitalize text-stone-900 dark:text-white">
              {stats.subscriptionPlan} Plan
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {stats.isPremium
                ? stats.subscriptionExpiresAt
                  ? `Premium until ${new Date(stats.subscriptionExpiresAt).toLocaleDateString()}`
                  : "Premium active — unlimited menu items"
                : "Free plan — up to 3 active menu items"}
            </p>
          </div>
        </div>

        {!stats.isPremium && (
          <Link
            href="/dashboard/vendor/subscription"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
          >
            Upgrade to Premium
          </Link>
        )}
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
        title="Menu & Orders Snapshot"
        data={[
          { label: "Total menu items", value: stats.totalMenuItems },
          { label: "Active menu items", value: stats.activeMenuItems },
          { label: "Pending approval", value: stats.pendingMenuItems },
          { label: "Pending orders", value: stats.pendingOrders },
          { label: "Accepted orders", value: stats.acceptedOrders },
        ]}
      />
    </div>
  );
}
