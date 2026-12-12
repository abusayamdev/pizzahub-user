"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, MessageSquareText } from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface OrdersResponse {
  success: boolean;
  data?: { orders: Order[] };
  message?: string;
}

const FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const path = filter
          ? `/api/vendor/orders?status=${filter}&limit=50`
          : "/api/vendor/orders?limit=50";
        const { status, json } = await api.get<OrdersResponse>(path);
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load orders.");
          setOrders([]);
          return;
        }
        setOrders(json?.data?.orders ?? []);
      } catch {
        if (!cancelled) {
          setError("Could not load orders.");
          setOrders([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [filter]);

  const updateStatus = async (orderId: string, status: "accepted" | "rejected") => {
    setBusyId(orderId);
    try {
      const { status: httpStatus, json } = await api.patch<{
        success: boolean;
        message?: string;
        data?: { order: Order };
      }>(`/api/vendor/orders/${orderId}/status`, { status });

      if (httpStatus === 200 && json?.data?.order) {
        toast.success(`Order ${status} successfully.`);
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId ? json.data!.order : order,
          ),
        );
      } else {
        toast.error(json?.message || "Could not update this order.");
      }
    } catch {
      toast.error("Could not update this order.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Customer Orders
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Accept or reject pending orders for your restaurant.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => setFilter(f.value)}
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

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : orders.length === 0 ? (
        <p className="rounded-3xl border border-orange-200 bg-white px-6 py-12 text-center text-sm font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          No orders found for this filter yet.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.itemImageUrl}
                    alt={order.itemName}
                    className="size-16 rounded-2xl object-cover"
                  />
                  <div>
                    <p className="font-extrabold text-stone-900 dark:text-white">
                      {order.itemName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {order.customerName} · {order.customerEmail}
                    </p>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-4 grid gap-2 text-sm text-stone-600 dark:text-stone-300 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <CalendarDays size={15} className="text-brand" />
                  Delivery: {new Date(order.deliveryDate).toLocaleDateString()}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin size={15} className="text-brand" />
                  {order.deliveryAddress}
                </p>
                {order.message && (
                  <p className="flex items-start gap-2 sm:col-span-2">
                    <MessageSquareText size={15} className="mt-0.5 shrink-0 text-brand" />
                    {order.message}
                  </p>
                )}
              </div>

              {order.status === "pending" && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => updateStatus(order.id, "accepted")}
                    className="rounded-full bg-green-600 font-bold text-white hover:bg-green-700"
                  >
                    Accept Order
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busyId === order.id}
                    onClick={() => updateStatus(order.id, "rejected")}
                    className="rounded-full border-red-300 font-bold text-red-600 hover:bg-red-50 hover:text-red-600"
                  >
                    Reject Order
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
