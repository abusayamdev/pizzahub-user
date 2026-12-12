import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-brand">
          <ShieldAlert size={32} />
        </div>
        <h1 className="mt-6 text-3xl font-black text-stone-900 dark:text-white">
          Access Denied
        </h1>
        <p className="mt-3 text-stone-500 dark:text-stone-400">
          You don&apos;t have permission to view this page. If you think this
          is a mistake, sign in with the right account.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="rounded-full border border-stone-300 px-6 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
