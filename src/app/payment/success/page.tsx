import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 size={32} />
        </div>
        <h1 className="mt-6 text-3xl font-black text-stone-900 dark:text-white">
          Payment Successful!
        </h1>
        <p className="mt-3 leading-7 text-stone-500 dark:text-stone-400">
          Thank you — your Premium upgrade payment was received. Your plan is
          activated automatically once Stripe confirms the payment through
          our secure webhook, usually within a few seconds.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/vendor/subscription"
            className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
          >
            View Subscription
          </Link>
          <Link
            href="/dashboard/vendor"
            className="rounded-full border border-stone-300 px-6 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Vendor Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
