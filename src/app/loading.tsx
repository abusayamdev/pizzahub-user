import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="flex flex-col items-center gap-3 text-stone-500 dark:text-stone-400">
        <LoaderCircle className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-semibold">Loading PizzaHub…</p>
      </div>
    </main>
  );
}
