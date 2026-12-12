"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, ChevronLeft, ChevronRight, Pizza } from "lucide-react";

import { api } from "@/lib/api";
import { MENU_CATEGORIES, type MenuItem } from "@/lib/types";
import MenuCard from "@/components/menu-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuListResponse {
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

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

function BrowseMenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search/location text inputs
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedLocation(location), 400);
    return () => clearTimeout(t);
  }, [location]);

  // Filter changes reset pagination from their event handlers below.

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      params.set("sort", sort);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (category) params.set("category", category);
      if (debouncedLocation.trim()) params.set("location", debouncedLocation.trim());

      try {
        const { status, json } = await api.get<MenuListResponse>(
          `/api/menu?${params.toString()}`,
        );
        if (cancelled) return;
        if (status !== 200) {
          setError(json?.message || "Could not load the menu. Please try again.");
          setItems([]);
          return;
        }
        setItems(json?.data?.items ?? []);
        setTotalPages(json?.data?.pagination?.totalPages ?? 1);
        setTotalItems(json?.data?.pagination?.totalItems ?? 0);
      } catch {
        if (!cancelled) {
          setError("Could not load the menu. Please check your connection.");
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, sort, category, debouncedSearch, debouncedLocation]);

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setLocation("");
    setDebouncedLocation("");
    setCategory("");
    setSort("newest");
    setPage(1);
  };

  const selectClassName =
    "h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 outline-none focus:border-brand dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

  return (
    <main className="flex-1 bg-orange-50/40 dark:bg-stone-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            Fresh from the oven
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            Browse Menu
          </h1>
          <p className="mt-2 max-w-2xl text-stone-500 dark:text-stone-400">
            Every slice below is from a verified restaurant and currently
            available to order.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 grid gap-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search by name</Label>
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <Input
                id="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Margherita"
                className="h-11 pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className={selectClassName}
            >
              <option value="">All categories</option>
              {MENU_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <Input
                id="location"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Dhanmondi"
                className="h-11 pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sort">Sort by</Label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className={selectClassName}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[380px] rounded-3xl" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:bg-red-950">
            <p className="font-semibold text-red-700 dark:text-red-300">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-orange-200 bg-white px-6 py-16 text-center dark:border-stone-800 dark:bg-stone-900">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-orange-100 text-brand">
              <Pizza size={26} />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-stone-900 dark:text-white">
              No pizzas found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-500 dark:text-stone-400">
              Nothing matches your current search and filters. Try a different
              name, category or area.
            </p>
            <Button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-full bg-brand font-bold text-white hover:bg-brand-dark"
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm font-semibold text-stone-500 dark:text-stone-400">
              {totalItems} item{totalItems === 1 ? "" : "s"} found
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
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
          </>
        )}
      </div>
    </main>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={null}>
      <BrowseMenuContent />
    </Suspense>
  );
}
