"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Pizza,
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  UserRound,
} from "lucide-react";

type UserRole = "customer" | "vendor" | "admin";

interface NavbarUser {
  name: string;
  role: UserRole;
}

interface NavbarProps {
  user?: NavbarUser | null;
  onLogout?: () => void;
}

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
  { label: "Why PizzaHub", href: "/#why-us" },
];

const dashboardRoutes: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

export default function Navbar({ user = null, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    // Section links should not appear as active routes.
    if (href.startsWith("/#")) {
      return false;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const dashboardLink = user ? dashboardRoutes[user.role] : "/login";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-white">
      {/* Announcement Bar */}
      <div className="bg-brand px-4 py-2 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        Discover your favorite pizza. Explore local restaurants!
      </div>

      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="PizzaHub homepage"
        >
          <div className="flex size-11 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
            <Pizza size={27} strokeWidth={2.2} />
          </div>

          <div className="leading-none">
            <span className="text-[25px] font-black tracking-tight text-stone-900">
              Pizza<span className="text-brand">Hub</span>
            </span>

            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-stone-500">
              Freshness Delivered
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {navigationLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative py-2 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "text-brand"
                  : "text-stone-600 hover:text-brand"
              }`}
            >
              {item.label}

              {isActive(item.href) && (
                <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-brand" />
              )}
            </Link>
          ))}
        </nav>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 lg:flex">
          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-3 text-sm font-bold text-stone-700 transition-colors hover:bg-stone-100"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-dark hover:shadow-lg"
              >
                Sign Up
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </>
          ) : (
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-full border border-stone-200 px-4 py-2.5 hover:bg-stone-50">
                <div className="flex size-9 items-center justify-center rounded-full bg-orange-100 text-brand">
                  <UserRound size={19} />
                </div>

                <div className="text-left">
                  <span className="block max-w-28 truncate text-sm font-bold text-stone-800">
                    {user.name}
                  </span>
                  <span className="block text-[10px] capitalize text-stone-500">
                    {user.role}
                  </span>
                </div>

                <ChevronDown
                  size={15}
                  className="text-stone-500 transition-transform group-open:rotate-180"
                />
              </summary>

              <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
                <Link
                  href={dashboardLink}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-stone-700 hover:bg-orange-50 hover:text-brand"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                )}
              </div>
            </details>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-800 transition-colors hover:bg-stone-100 lg:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-6 pt-4 shadow-lg lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navigationLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeMobileMenu}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive(item.href)
                    ? "bg-orange-50 text-brand"
                    : "text-stone-700 hover:bg-stone-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-stone-100 pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="rounded-full border border-stone-300 px-4 py-3 text-center text-sm font-bold text-stone-700 hover:bg-stone-50"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="rounded-full bg-brand px-4 py-3 text-center text-sm font-bold text-white hover:bg-brand-dark"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div className="flex size-10 items-center justify-center rounded-full bg-orange-100 text-brand">
                    <UserRound size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-stone-900">
                      {user.name}
                    </p>
                    <p className="text-xs capitalize text-stone-500">
                      {user.role}
                    </p>
                  </div>
                </div>

                <Link
                  href={dashboardLink}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-xl bg-orange-50 px-4 py-3 text-sm font-bold text-brand"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      closeMobileMenu();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
