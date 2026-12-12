"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import MenuItemForm, {
  type MenuItemFormValues,
} from "@/components/menu-item-form";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemResponse {
  success: boolean;
  data?: { item: MenuItem };
  message?: string;
}

export default function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status, json } = await api.get<ItemResponse>(
          `/api/vendor/menu/${id}`,
        );
        if (cancelled) return;
        if (status !== 200 || !json?.data?.item) {
          setError(json?.message || "Menu item not found.");
          return;
        }
        setItem(json.data.item);
      } catch {
        if (!cancelled) setError("Could not load this menu item.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (values: MenuItemFormValues): Promise<boolean> => {
    const { status, json } = await api.patch<{
      success: boolean;
      message?: string;
      data?: { item: MenuItem };
    }>(`/api/vendor/menu/${id}`, values);

    if (status === 200) {
      const updated = json?.data?.item;
      if (updated && updated.status === "pending" && item?.status === "approved") {
        toast.success(
          "Changes saved. This item is back in review and hidden until re-approved.",
        );
      } else {
        toast.success("Menu item updated successfully!");
      }
      router.push("/dashboard/vendor/menu");
      return true;
    }

    toast.error(json?.message || "Could not update the menu item.");
    return false;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Edit Menu Item
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-500 dark:text-stone-400">
          Changing name, description, price, category, location or image sends
          an approved item back to pending review and hides it from customers
          until an admin approves again.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : error || !item ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
          {error || "Menu item not found."}
        </p>
      ) : (
        <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <MenuItemForm
            initialItem={item}
            submitLabel="Save Changes"
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </div>
  );
}
