"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { api } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface TransactionsResponse {
  success: boolean;
  data?: {
    transactions: Transaction[];
    pagination: {
      currentPage: number;
      perPage: number;
      totalTransactions: number;
      totalPages: number;
    };
  };
  message?: string;
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { status, json } = await api.get<TransactionsResponse>(
          `/api/admin/transactions?page=${page}&limit=10`,
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load transactions.");
          return;
        }
        setTransactions(json?.data?.transactions ?? []);
        setTotalPages(json?.data?.pagination?.totalPages ?? 1);
      } catch {
        if (!cancelled) setError("Could not load transactions.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Transactions
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Vendor subscription payments. Records are read-only — payment status
          is controlled solely by Stripe webhooks.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : transactions.length === 0 ? (
        <p className="rounded-3xl border border-orange-200 bg-white px-6 py-12 text-center text-sm font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          No transactions yet. Premium upgrades will appear here.
        </p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-extrabold capitalize text-stone-900 dark:text-white">
                    {tx.plan} subscription
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {tx.vendor
                      ? `${tx.vendor.businessName || tx.vendor.name} · ${tx.vendor.email}`
                      : `Vendor ${tx.vendorId}`}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-stone-400">
                    {new Date(tx.createdAt).toLocaleString()} ·{" "}
                    {tx.stripeSessionId}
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
