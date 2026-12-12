"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Pizza,
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Settings,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole, settingsPathForRole } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
  { label: "Why PizzaHub", href: "/#why-us" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme is only known on the client; render the same icon on the server
  // and on first client render to avoid a hydration mismatch.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const user = session?.user ?? null;
  const dashboardLink = dashboardPathForRole(user?.role);
  const settingsLink = settingsPathForRole(user?.role);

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

  const handleLogout = async () => {
    closeMobileMenu();
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message || "Failed to sign out. Please try again.");
      return;
    }
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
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
            <span className="text-[25px] font-black tracking-tight text-stone-900 dark:text-white">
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
                  : "text-stone-600 hover:text-brand dark:text-stone-300"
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
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            {mounted && theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-3 text-sm font-bold text-stone-700 transition-colors hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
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
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-3 rounded-full border border-stone-200 px-4 py-2.5 outline-none transition-colors hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="size-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-brand">
                    {user.name?.trim().charAt(0).toUpperCase() || "P"}
                  </div>
                )}

                <div className="text-left">
                  <span className="block max-w-28 truncate text-sm font-bold text-stone-800 dark:text-stone-100">
                    {user.name}
                  </span>
                  <span className="block text-[10px] capitalize text-stone-500">
                    {user.role}
                  </span>
                </div>

                <ChevronDown
                  size={15}
                  className="text-stone-500 transition-transform"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <span className="block truncate">{user.name}</span>
                    <span className="block truncate text-xs font-normal text-stone-500">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(dashboardLink)}>
                  <LayoutDashboard size={16} className="mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(settingsLink)}>
                  <Settings size={16} className="mr-2" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-200"
          >
            {mounted && theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-800 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800 lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-6 pt-4 shadow-lg dark:border-stone-800 dark:bg-stone-950 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navigationLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeMobileMenu}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive(item.href)
                    ? "bg-orange-50 text-brand"
                    : "text-stone-700 hover:bg-stone-50 dark:text-stone-200 dark:hover:bg-stone-800"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-stone-100 pt-4 dark:border-stone-800">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="rounded-full border border-stone-300 px-4 py-3 text-center text-sm font-bold text-stone-700 dark:border-stone-600 dark:text-stone-100"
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
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name}
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-brand">
                      {user.name?.trim().charAt(0).toUpperCase() || "P"}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-stone-900 dark:text-white">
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

                <Link
                  href={settingsLink}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  <Settings size={18} />
                  Profile Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
