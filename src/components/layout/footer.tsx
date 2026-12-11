import Link from "next/link";
import {
  Pizza,
  
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";

export default function Footer() {
  return (
    <footer id="contact" className="bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <Link href="/" className="mb-5 inline-flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-brand text-white">
              <Pizza size={25} />
            </div>
            <span className="text-2xl font-extrabold text-white">
              Pizza<span className="text-red-400">Hub</span>
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-7 text-stone-400">
            Good food brings people together. Discover local restaurants and
            enjoy delicious pizzas with PizzaHub.
          </p>

          <div className="mt-6 flex gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex size-10 items-center justify-center rounded-full border border-stone-700 transition-colors hover:border-brand hover:bg-brand hover:text-white"
            >
            
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex size-10 items-center justify-center rounded-full border border-stone-700 transition-colors hover:border-brand hover:bg-brand hover:text-white"
            >
              
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Quick Links</h3>

          <div className="flex flex-col gap-4 text-sm">
            <Link href="/" className="transition-colors hover:text-red-400">
              Home
            </Link>
            <Link
              href="/#menu"
              className="transition-colors hover:text-red-400"
            >
              Browse Menu
            </Link>
            <Link
              href="/#why-us"
              className="transition-colors hover:text-red-400"
            >
              Why PizzaHub
            </Link>
            <Link
              href="/#how-it-works"
              className="transition-colors hover:text-red-400"
            >
              How It Works
            </Link>
          </div>
        </div>

        {/* Account */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Your Account</h3>

          <div className="flex flex-col gap-4 text-sm">
            <Link
              href="/login"
              className="transition-colors hover:text-red-400"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="transition-colors hover:text-red-400"
            >
              Create Account
            </Link>
            <Link
              href="/register"
              className="transition-colors hover:text-red-400"
            >
              Join as Restaurant
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-6 text-base font-bold text-white">Contact Us</h3>

          <div className="flex flex-col gap-5 text-sm text-stone-400">
            <div className="flex items-center gap-3">
              <Mail size={17} className="shrink-0 text-red-400" />
              <span>Contact information coming soon</span>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={17} className="shrink-0 text-red-400" />
              <span>Support information coming soon</span>
            </div>

            <div className="flex items-center gap-3">
              <MapPin size={17} className="shrink-0 text-red-400" />
              <span>Restaurant locations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter-style CTA */}
      <div className="border-y border-stone-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
          <div>
            <h3 className="text-lg font-bold text-white">
              Ready for something delicious?
            </h3>
            <p className="mt-1 text-sm text-stone-400">
              Explore restaurants and discover your next favorite pizza.
            </p>
          </div>

          <Link
            href="/#menu"
            className="flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Explore Menu <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-stone-500 sm:px-6 md:flex-row lg:px-8">
        <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
        <p>Made with care for pizza lovers.</p>
      </div>
    </footer>
  );
}
