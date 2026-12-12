import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  MapPin,
  Star,
  Utensils,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

const heroFeatures = [
  {
    icon: BadgeCheck,
    label: "Verified Restaurant Listings",
  },
  {
    icon: Utensils,
    label: "Explore Delicious Menus",
  },
  {
    icon: Clock3,
    label: "Convenient Ordering",
  },
];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#fff7ed]">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[500px] rounded-full bg-orange-200/40 blur-3xl" />

      <div className="mx-auto grid min-h-[640px] max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        {/* Hero Content */}
        <div className="relative z-10">
          <Badge
            variant="outline"
            className="mb-7 gap-2 rounded-full border-orange-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-brand"
          >
            <Star size={14} fill="currentColor" className="text-amber-500" />
            DISCOVER YOUR NEXT FAVORITE PIZZA
          </Badge>

          <h1 className="max-w-2xl text-5xl font-black leading-[1.1] tracking-tight text-stone-900 sm:text-6xl lg:text-[68px]">
            Fresh & Hot
            <span className="block text-brand">Pizza,</span>
            <span className="block">Made for You.</span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-stone-600 sm:text-lg">
            Discover amazing local pizza restaurants, explore delicious menus,
            and find the perfect slice for every moment.
          </p>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/menu"
              className={buttonVariants({
                size: "lg",
                className:
                  "h-13 rounded-full bg-brand px-7 text-sm font-bold text-white shadow-lg shadow-red-900/15 hover:bg-brand-dark",
              })}
            >
              Explore Pizza Menu
              <ArrowRight data-icon="inline-end" size={18} />
            </Link>

            <Link
              href="#how-it-works"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-13 rounded-full border-stone-300 bg-white px-7 text-sm font-bold text-stone-800 hover:border-brand hover:bg-orange-50 hover:text-brand",
              })}
            >
              How It Works
            </Link>
          </div>

          {/* Feature List */}
          <div className="mt-12 grid gap-4 border-t border-orange-200 pt-8 sm:grid-cols-3">
            {heroFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <div key={feature.label} className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
                    <Icon size={19} />
                  </div>

                  <span className="text-xs font-bold leading-5 text-stone-700">
                    {feature.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative mx-auto w-full max-w-[570px]">
          <Card className="relative overflow-hidden rounded-[32px] border-[8px] border-white bg-white p-0 shadow-2xl">
            <CardContent className="relative aspect-square p-0">
              <div
                role="img"
                aria-label="Freshly baked pizza with delicious toppings"
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop')",
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

              {/* Image Information */}
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/30 bg-white/90 p-5 backdrop-blur-md">
                <p className="text-xs font-bold tracking-wider text-brand">
                  DISCOVER LOCAL FAVORITES
                </p>

                <div className="mt-2 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-stone-900 sm:text-xl">
                      Your Pizza Journey Starts Here
                    </h2>

                    <p className="mt-1 text-xs text-stone-500">
                      Explore restaurants on PizzaHub.
                    </p>
                  </div>

                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <ArrowRight size={21} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Floating Feature Card */}
          <Card className="absolute -left-4 top-10 hidden w-60 border-orange-100 bg-white shadow-xl sm:block lg:-left-10">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-brand">
                <BadgeCheck size={23} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Quality Listings
                </h3>

                <p className="mt-1 text-xs text-stone-500">
                  Explore approved menus
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Location Card */}
          <Card className="absolute -right-3 top-1/2 hidden -translate-y-1/2 border-orange-100 bg-white shadow-xl sm:block lg:-right-8">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 items-center justify-center rounded-full bg-red-50 text-brand">
                <MapPin size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Local Restaurants
                </h3>

                <p className="mt-1 text-xs text-stone-500">
                  Discover nearby choices
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
