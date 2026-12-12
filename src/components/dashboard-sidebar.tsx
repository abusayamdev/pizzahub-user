"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  PlusCircle,
  ShoppingBag,
  Crown,
  Settings,
  Users,
  CreditCard,
  Heart,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/types";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

function navForRole(role: string): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
      { label: "Manage Menu Items", href: "/dashboard/admin/menu", icon: UtensilsCrossed },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
      { label: "Profile Settings", href: "/dashboard/admin/settings", icon: Settings },
    ];
  }

  if (role === "vendor") {
    return [
      { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
      { label: "My Menu Items", href: "/dashboard/vendor/menu", icon: UtensilsCrossed },
      { label: "Add Menu Item", href: "/dashboard/vendor/menu/new", icon: PlusCircle },
      { label: "Customer Orders", href: "/dashboard/vendor/orders", icon: ShoppingBag },
      { label: "Subscription", href: "/dashboard/vendor/subscription", icon: Crown },
      { label: "Profile Settings", href: "/dashboard/vendor/settings", icon: Settings },
    ];
  }

  return [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: ShoppingBag },
    { label: "Favorites", href: "/dashboard/customer/favorites", icon: Heart },
    { label: "Profile Settings", href: "/dashboard/customer/settings", icon: Settings },
  ];
}

export default function DashboardSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = navForRole(user.role);

  const handleLogout = async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message || "Failed to sign out.");
      return;
    }
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-2 pb-6">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name}
            className="size-11 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-full bg-orange-100 text-base font-bold text-brand">
            {user.name?.trim().charAt(0).toUpperCase() || "P"}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-stone-900 dark:text-white">
            {user.name}
          </p>
          <p className="truncate text-xs text-stone-500">{user.email}</p>
          <span className="mt-1 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
            {user.role}
          </span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Dashboard">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== `/dashboard/${user.role}` &&
              pathname.startsWith(`${item.href}/`));

          // Overview link is active only on the exact dashboard home
          const isActive =
            item.label === "Overview" ? pathname === item.href : active;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-brand text-white shadow-sm"
                  : "text-stone-700 hover:bg-orange-50 hover:text-brand dark:text-stone-200 dark:hover:bg-stone-800"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <div className="mb-6 flex items-center justify-between lg:hidden">
        <p className="text-sm font-bold capitalize text-stone-700 dark:text-stone-200">
          {user.role} Dashboard
        </p>
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
          className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-200"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mb-6 rounded-3xl border border-orange-100 bg-white p-5 shadow-lg dark:border-stone-800 dark:bg-stone-900 lg:hidden">
          {navContent}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-32 hidden h-fit w-64 shrink-0 self-start rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:block">
        {navContent}
      </aside>
    </>
  );
}
