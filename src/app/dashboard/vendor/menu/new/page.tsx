"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { api } from "@/lib/api";
import MenuItemForm, {
  type MenuItemFormValues,
} from "@/components/menu-item-form";

export default function AddMenuItemPage() {
  const router = useRouter();

  const handleSubmit = async (values: MenuItemFormValues): Promise<boolean> => {
    const { status, json } = await api.post<{
      success: boolean;
      message?: string;
    }>("/api/vendor/menu", values);

    if (status === 201) {
      toast.success("Menu item submitted for admin approval!");
      router.push("/dashboard/vendor/menu");
      return true;
    }

    toast.error(json?.message || "Could not create the menu item.");
    return false;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Add Menu Item
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          New items start as <strong>pending</strong> and become visible to
          customers after admin approval.
        </p>
      </div>

      <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <MenuItemForm submitLabel="Submit for Approval" onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
