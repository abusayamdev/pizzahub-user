import Link from "next/link";
import { Pizza, ArrowUpRight, Mail, Phone, MapPin } from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
  { label: "Why PizzaHub", href: "/#why-us" },
  { label: "How It Works", href: "/#how-it-works" },
];

const accountLinks = [
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
  { label: "Join as Restaurant", href: "/register" },
];

// Facebook icon
function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px]"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.019 4.388 11.001 10.125 11.854v-8.385H7.078v-3.47h3.047V9.429c0-3.017 1.792-4.685 4.533-4.685 1.313 0 2.686.236 2.686.236v2.96h-1.513c-1.49 0-1.953.931-1.953 1.887v2.265h3.328l-.532 3.47h-2.796v8.385C19.612 23.074 24 18.092 24 12.073Z" />
    </svg>
  );
}

// Instagram icon
function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300">
      {/* Main Footer */}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand Section */}
        <div>
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-3"
            aria-label="PizzaHub Home"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-brand text-white shadow-lg">
              <Pizza size={25} strokeWidth={2.2} />
            </div>

            <span className="text-2xl font-extrabold text-white">
              Pizza<span className="text-red-400">Hub</span>
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-7 text-stone-400">
            Discover local pizza restaurants, explore delicious menus, and find
            your favorite food with PizzaHub. Great food brings people together.
          </p>

          {/* Social Links */}
          <div className="mt-6 flex gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex size-10 items-center justify-center rounded-full border border-stone-700 transition-all hover:border-brand hover:bg-brand hover:text-white"
            >
              <FacebookIcon />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex size-10 items-center justify-center rounded-full border border-stone-700 transition-all hover:border-brand hover:bg-brand hover:text-white"
            >
              <InstagramIcon />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Quick Links</h3>

          <ul className="flex flex-col gap-4">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-stone-400 transition-colors hover:text-red-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account Links */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Your Account</h3>

          <ul className="flex flex-col gap-4">
            {accountLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-stone-400 transition-colors hover:text-red-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Contact Us</h3>

          <ul className="flex flex-col gap-5">
            <li className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-red-400" />
              <span className="text-sm leading-6 text-stone-400">
                Contact email will be added before launch.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-red-400" />
              <span className="text-sm leading-6 text-stone-400">
                Support number will be added before launch.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-red-400" />
              <span className="text-sm leading-6 text-stone-400">
                Explore restaurants in your area.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-y border-stone-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
          <div>
            <h3 className="text-lg font-bold text-white">
              Ready for Something Delicious?
            </h3>

            <p className="mt-2 text-sm text-stone-400">
              Discover restaurants and find your next favorite pizza.
            </p>
          </div>

          <Link
            href="/menu"
            className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Explore Menu
            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* Copyright */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-stone-500 sm:px-6 md:flex-row lg:px-8">
        <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>

        <p>Made with care for pizza lovers.</p>
      </div>
    </footer>
  );
}
