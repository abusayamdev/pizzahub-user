"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import MenuCard from "@/components/menu-card";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuListResponse {
  success: boolean;
  data?: {
    items: MenuItem[];
  };
  message?: string;
}

export default function FeaturedMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { status, json } = await api.get<MenuListResponse>(
          "/api/menu?limit=6",
        );
        if (cancelled) return;
        if (status !== 200) {
          setError("Could not load featured pizzas right now.");
          return;
        }
        setItems(json?.data?.items ?? []);
      } catch {
        if (!cancelled) setError("Could not load featured pizzas right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            Handpicked for you
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            Featured Menu Items
          </h2>
          <p className="mt-3 max-w-xl text-stone-500 dark:text-stone-400">
            Fresh from verified local kitchens — approved and loved by pizza
            lovers.
          </p>
        </div>

        <Link
          href="/menu"
          className="group inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
        >
          Explore full menu
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </motion.div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[380px] rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
          {error}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-orange-200 bg-orange-50 px-5 py-8 text-center text-sm font-semibold text-stone-600 dark:bg-stone-900 dark:text-stone-300">
          No featured pizzas yet — check back soon, our kitchens are firing
          up!
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
            >
              <MenuCard item={item} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
