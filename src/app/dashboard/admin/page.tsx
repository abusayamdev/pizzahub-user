"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Store,
  UserRound,
  UtensilsCrossed,
  Clock3,
  CreditCard,
} from "lucide-react";

import { api } from "@/lib/api";
import SimpleChart from "@/components/dashboard/simple-chart";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalAdmins: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
  totalRevenue: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<{
          data?: AdminStats;
          message?: string;
        }>("/api/admin/stats");
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load admin statistics.");
          return;
        }
        setStats(json?.data ?? null);
      } catch {
        if (!cancelled) setError("Could not load admin statistics.");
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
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
    { label: "Total Users", value: stats.totalUsers, icon: Users },
    { label: "Vendors", value: stats.totalVendors, icon: Store },
    { label: "Customers", value: stats.totalCustomers, icon: UserRound },
    { label: "Menu Items", value: stats.totalMenuItems, icon: UtensilsCrossed },
    { label: "Pending Approval", value: stats.pendingMenuItems, icon: Clock3 },
    {
      label: "Transactions",
      value: stats.totalTransactions,
      icon: CreditCard,
      suffix: ` · $${Number(stats.totalRevenue).toFixed(2)} revenue`,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Platform health at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                {"suffix" in card && card.suffix ? (
                  <span className="normal-case text-stone-400">{card.suffix}</span>
                ) : null}
              </p>
            </div>
          );
        })}
      </div>

      <SimpleChart
        title="Users by Role"
        data={[
          { label: "Customers", value: stats.totalCustomers },
          { label: "Vendors", value: stats.totalVendors },
          { label: "Admins", value: stats.totalAdmins },
        ]}
      />
    </div>
  );
}
