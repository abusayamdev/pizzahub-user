"use client";

import { useEffect, useState } from "react";
import { Crown, LoaderCircle, ShieldCheck, Infinity as InfinityIcon } from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface SubscriptionResponse {
  success: boolean;
  data?: {
    subscriptionPlan: string;
    subscriptionExpiresAt: string | null;
    isPremium: boolean;
    transactions: Transaction[];
  };
  message?: string;
}

export default function VendorSubscriptionPage() {
  const [data, setData] = useState<SubscriptionResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<SubscriptionResponse>(
          "/api/vendor/subscription?limit=20",
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load subscription info.");
          return;
        }
        setData(json?.data ?? null);
      } catch {
        if (!cancelled) setError("Could not load subscription info.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const { status, json } = await api.post<{
        success: boolean;
        message?: string;
        data?: { url?: string };
      }>("/api/vendor/subscription/checkout", {});

      if (status === 200 && json?.data?.url) {
        window.location.href = json.data.url;
        return;
      }

      toast.error(
        json?.message || "Could not start checkout. Please try again.",
      );
    } catch {
      toast.error("Could not start checkout. Please try again.");
    } finally {
      setUpgrading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton className="h-56 rounded-3xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
        {error || "No subscription information available."}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Subscription
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Manage your PizzaHub vendor plan.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div
          className={`rounded-3xl border p-6 ${
            data.isPremium
              ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40"
              : "border-orange-100 bg-white dark:border-stone-800 dark:bg-stone-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex size-12 items-center justify-center rounded-full ${
                data.isPremium
                  ? "bg-amber-500 text-white"
                  : "bg-orange-100 text-brand"
              }`}
            >
              <Crown size={24} />
            </span>
            <div>
              <p className="text-xl font-black capitalize text-stone-900 dark:text-white">
                {data.subscriptionPlan} Plan
              </p>
              <p className="text-xs text-stone-500">
                {data.isPremium
                  ? data.subscriptionExpiresAt
                    ? `Active until ${new Date(data.subscriptionExpiresAt).toLocaleDateString()}`
                    : "Premium active"
                  : "Current plan"}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-sm text-stone-600 dark:text-stone-300">
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-brand" />
              {data.isPremium
                ? "Unlimited active menu items"
                : "Up to 3 active menu items"}
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-brand" />
              Premium badge & featured placement
            </li>
            <li className="flex items-center gap-2">
              <InfinityIcon size={16} className="text-brand" />
              Full vendor dashboard & order management
            </li>
          </ul>

          {!data.isPremium && (
            <Button
              type="button"
              onClick={handleUpgrade}
              disabled={upgrading}
              className="mt-6 w-full rounded-full bg-brand py-3 font-bold text-white hover:bg-brand-dark sm:w-auto sm:px-8"
            >
              {upgrading ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Redirecting to Stripe…
                </>
              ) : (
                <>
                  <Crown size={17} className="mr-2" />
                  Upgrade to Premium
                </>
              )}
            </Button>
          )}

          <p className="mt-4 text-xs leading-5 text-stone-500">
            Premium is activated only after Stripe confirms payment through
            our secure webhook — never from the browser redirect alone.
          </p>
        </div>

        <div className="rounded-3xl border border-orange-100 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-extrabold text-stone-900 dark:text-white">
            Plan comparison
          </h2>
          <div className="mt-4 space-y-4 text-sm">
            <div className="rounded-2xl bg-orange-50 p-4 dark:bg-stone-800">
              <p className="font-bold text-stone-900 dark:text-white">Free</p>
              <p className="mt-1 text-stone-500">
                Max 3 active menu items · basic dashboard · order management
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40">
              <p className="font-bold text-amber-700">Premium</p>
              <p className="mt-1 text-stone-500 dark:text-stone-400">
                Unlimited active items · Premium badge · featured placement ·
                everything in Free
              </p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-extrabold text-stone-900 dark:text-white">
          Payment History
        </h2>
        {data.transactions.length === 0 ? (
          <p className="rounded-3xl border border-orange-200 bg-white px-6 py-10 text-center text-sm font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
            No payments yet. Your transactions will appear here after checkout.
          </p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {data.transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"
                >
                  <div>
                    <p className="font-bold capitalize text-stone-900 dark:text-white">
                      {tx.plan} subscription
                    </p>
                    <p className="text-xs text-stone-500">
                      {new Date(tx.createdAt).toLocaleString()} ·{" "}
                      {tx.stripeSessionId.slice(0, 18)}…
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-stone-900 dark:text-white">
                      {tx.currency.toUpperCase()} {Number(tx.amount).toFixed(2)}
                    </span>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
