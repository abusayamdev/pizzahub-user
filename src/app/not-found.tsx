import Link from "next/link";
import { Pizza } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-orange-100 text-brand">
          <Pizza size={32} />
        </div>
        <h1 className="mt-6 text-5xl font-black text-stone-900 dark:text-white">
          404
        </h1>
        <p className="mt-3 text-stone-500 dark:text-stone-400">
          This slice doesn&apos;t exist. The page you&apos;re looking for has
          been eaten or moved.
        </p>
        <Link
          href="/menu"
          className="mt-8 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
        >
          Browse the Menu
        </Link>
      </div>
    </main>
  );
}
