"use client";

import { MapPin, Star, Store } from "lucide-react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import type { MenuItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const vendorLabel = item.vendor
    ? item.vendor.businessName || item.vendor.name
    : "PizzaHub Restaurant";

  const handleViewDetails = () => {
    if (!session?.user) {
      router.push(`/login?next=/menu/${item.id}`);
      return;
    }
    router.push(`/menu/${item.id}`);
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-stone-800 dark:bg-stone-900">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-orange-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="size-full object-cover"
        />
        <Badge className="absolute left-3 top-3 rounded-full bg-brand font-bold text-white">
          {item.category}
        </Badge>
        {item.vendor?.isPremium && (
          <Badge className="absolute right-3 top-3 gap-1 rounded-full bg-amber-500 font-bold text-white">
            <Star size={12} fill="currentColor" />
            Premium
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold leading-snug text-stone-900 dark:text-white">
          {item.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-500 dark:text-stone-400">
          {item.description}
        </p>

        <div className="mt-3 space-y-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <p className="flex items-center gap-1.5">
            <Store size={14} className="text-brand" />
            {vendorLabel}
          </p>
          {item.location && (
            <p className="flex items-center gap-1.5">
              <MapPin size={14} className="text-brand" />
              {item.location}
            </p>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="text-xl font-black text-brand">
            ৳{Number(item.price).toFixed(2)}
          </span>

          <button
            type="button"
            onClick={handleViewDetails}
            className={buttonVariants({
              className:
                "h-10 rounded-full bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark",
            })}
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
