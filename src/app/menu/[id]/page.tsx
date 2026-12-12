"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Store,
  Star,
  Heart,
  LoaderCircle,
  ShieldAlert,
  Trash2,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { MenuItem, Review } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemResponse {
  success: boolean;
  data?: { item: MenuItem };
  message?: string;
}

interface ReviewsResponse {
  success: boolean;
  data?: {
    reviews: Review[];
    summary: { averageRating: number; totalReviews: number };
  };
}

export default function MenuItemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [ordering, setOrdering] = useState(false);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favBusy, setFavBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { status, json } = await api.get<ItemResponse>(`/api/menu/${id}`);
        if (cancelled) return;
        if (status === 404) {
          setNotFound(true);
          return;
        }
        if (status !== 200 || !json?.data?.item) {
          setNotFound(true);
          return;
        }
        setItem(json.data.item);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const loadReviews = async () => {
    const { status, json } = await api.get<ReviewsResponse>(
      `/api/menu/${id}/reviews?limit=50`,
    );
    if (status === 200 && json?.data) {
      setReviews(json.data.reviews);
      setAvgRating(json.data.summary.averageRating);
      setTotalReviews(json.data.summary.totalReviews);
    }
  };

  useEffect(() => {
    if (!item) return;
    let cancelled = false;

    (async () => {
      const { status, json } = await api.get<ReviewsResponse>(
        `/api/menu/${id}/reviews?limit=50`,
      );
      if (cancelled) return;
      if (status === 200 && json?.data) {
        setReviews(json.data.reviews);
        setAvgRating(json.data.summary.averageRating);
        setTotalReviews(json.data.summary.totalReviews);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [item, id]);

  useEffect(() => {
    if (!user || user.role !== "customer" || !item) return;
    let cancelled = false;
    (async () => {
      const { status, json } = await api.get<{
        data?: { items: MenuItem[] };
      }>("/api/customer/favorites?limit=50");
      if (!cancelled && status === 200 && json?.data?.items) {
        setIsFavorite(json.data.items.some((fav) => fav.id === item.id));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, item]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4 rounded-xl" />
            <Skeleton className="h-5 w-1/2 rounded-lg" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-12 w-40 rounded-full" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !item) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-md text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-brand">
            <ShieldAlert size={32} />
          </div>
          <h1 className="mt-6 text-3xl font-black text-stone-900 dark:text-white">
            Item not found
          </h1>
          <p className="mt-3 text-stone-500 dark:text-stone-400">
            This menu item doesn&apos;t exist, is still under review, or is no
            longer available.
          </p>
          <Link
            href="/menu"
            className="mt-8 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
          >
            Back to Browse Menu
          </Link>
        </div>
      </main>
    );
  }

  const isOwnItem = user?.role === "vendor" && user.id === item.vendorId;
  const today = new Date().toISOString().slice(0, 10);

  const handleOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrdering(true);
    try {
      const { status, json } = await api.post<{
        success: boolean;
        message?: string;
      }>("/api/orders", {
        itemId: item.id,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      });

      if (status === 201) {
        toast.success("Order placed successfully!");
        router.push("/dashboard/customer/orders");
        return;
      }

      toast.error(
        (json as { message?: string } | null)?.message ||
          "Could not place your order. Please try again.",
      );
    } catch {
      toast.error("Could not place your order. Please try again.");
    } finally {
      setOrdering(false);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      router.push(`/login?next=/menu/${item.id}`);
      return;
    }
    setFavBusy(true);
    try {
      if (isFavorite) {
        const { status } = await api.del(`/api/customer/favorites/${item.id}`);
        if (status === 200) {
          setIsFavorite(false);
          toast.success("Removed from favorites.");
        } else {
          toast.error("Could not update favorites.");
        }
      } else {
        const { status, json } = await api.post("/api/customer/favorites", {
          itemId: item.id,
        });
        if (status === 200 || status === 201) {
          setIsFavorite(true);
          toast.success("Added to favorites!");
        } else {
          toast.error(
            (json as { message?: string } | null)?.message ||
              "Could not update favorites.",
          );
        }
      }
    } catch {
      toast.error("Could not update favorites.");
    } finally {
      setFavBusy(false);
    }
  };

  const handleReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1 || rating > 5) {
      toast.error("Please choose a rating from 1 to 5 stars.");
      return;
    }
    setReviewSubmitting(true);
    try {
      const { status, json } = await api.post<{
        success: boolean;
        message?: string;
      }>(`/api/menu/${item.id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      if (status === 200 || status === 201) {
        toast.success("Thanks for your review!");
        setRating(0);
        setComment("");
        await loadReviews();
      } else {
        toast.error(json?.message || "Could not save your review.");
      }
    } catch {
      toast.error("Could not save your review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const { status } = await api.del(`/api/menu/${item.id}/reviews/${reviewId}`);
    if (status === 200) {
      toast.success("Review deleted.");
      await loadReviews();
    } else {
      toast.error("Could not delete the review.");
    }
  };

  const vendorLabel = item.vendor
    ? item.vendor.businessName || item.vendor.name
    : "PizzaHub Restaurant";

  return (
    <main className="flex-1 bg-orange-50/40 dark:bg-stone-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Image */}
          <div>
            <div className="overflow-hidden rounded-[2rem] border-8 border-white bg-white shadow-xl dark:border-stone-900 dark:bg-stone-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.name}
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="mt-4 flex gap-3">
              {[item.imageUrl].map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={`${item.name} thumbnail`}
                  className="size-20 rounded-2xl border-2 border-brand object-cover"
                />
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-brand font-bold text-white">
                {item.category}
              </Badge>
              {item.vendor?.isPremium && (
                <Badge className="gap-1 rounded-full bg-amber-500 font-bold text-white">
                  <Star size={12} fill="currentColor" />
                  Premium Vendor
                </Badge>
              )}
              {totalReviews > 0 && (
                <span className="flex items-center gap-1 text-sm font-bold text-stone-700 dark:text-stone-200">
                  <Star size={16} className="text-amber-500" fill="currentColor" />
                  {avgRating.toFixed(1)} ({totalReviews} review
                  {totalReviews === 1 ? "" : "s"})
                </span>
              )}
            </div>

            <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 dark:text-white">
              {item.name}
            </h1>

            <p className="mt-4 leading-7 text-stone-600 dark:text-stone-300">
              {item.description}
            </p>

            <div className="mt-6 space-y-2.5 text-sm font-semibold text-stone-600 dark:text-stone-300">
              <p className="flex items-center gap-2">
                <Store size={17} className="text-brand" />
                {vendorLabel}
              </p>
              {item.location && (
                <p className="flex items-center gap-2">
                  <MapPin size={17} className="text-brand" />
                  {item.location}
                </p>
              )}
            </div>

            <p className="mt-6 text-4xl font-black text-brand">
              ৳{Number(item.price).toFixed(2)}
            </p>

            {user?.role === "customer" && (
              <button
                type="button"
                onClick={handleFavorite}
                disabled={favBusy}
                className={`mt-5 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition-colors ${
                  isFavorite
                    ? "border-brand bg-orange-50 text-brand dark:bg-stone-900"
                    : "border-stone-300 text-stone-700 hover:border-brand hover:text-brand dark:border-stone-700 dark:text-stone-200"
                }`}
              >
                <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
                {isFavorite ? "Saved to Favorites" : "Add to Favorites"}
              </button>
            )}

            {/* Order section */}
            <div className="mt-8 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
              {!user ? (
                <div>
                  <h2 className="text-lg font-extrabold text-stone-900 dark:text-white">
                    Ready to order?
                  </h2>
                  <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                    Sign in to place your order for delivery.
                  </p>
                  <Link
                    href={`/login?next=/menu/${item.id}`}
                    className="mt-4 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
                  >
                    Sign in to Order
                  </Link>
                </div>
              ) : isOwnItem ? (
                <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
                  This is your own menu item, so it can&apos;t be ordered by
                  your vendor account. Manage it from your vendor dashboard.
                </p>
              ) : user.role !== "customer" ? (
                <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
                  Only customer accounts can place orders. Admins and vendors
                  cannot order from here.
                </p>
              ) : (
                <form onSubmit={handleOrder} className="space-y-4">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-stone-900 dark:text-white">
                    <CalendarDays size={19} className="text-brand" />
                    Order this pizza
                  </h2>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryDate">Delivery Date</Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      min={today}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryAddress">Delivery Address</Label>
                    <Input
                      id="deliveryAddress"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House, Road, Area — where should we deliver?"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orderMessage">
                      Additional Message <span className="text-stone-400">(optional)</span>
                    </Label>
                    <Input
                      id="orderMessage"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Extra cheese, less spicy…"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={ordering}
                    className="w-full rounded-full bg-brand py-3 font-bold text-white hover:bg-brand-dark"
                  >
                    {ordering ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        Placing order…
                      </>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16">
          <h2 className="text-2xl font-black text-stone-900 dark:text-white">
            Customer Reviews
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-stone-500">
            <Star size={16} className="text-amber-500" fill="currentColor" />
            {totalReviews > 0
              ? `${avgRating.toFixed(1)} average from ${totalReviews} review${totalReviews === 1 ? "" : "s"}`
              : "No reviews yet — be the first to rate this pizza!"}
          </p>

          {user?.role === "customer" && (
            <form
              onSubmit={handleReview}
              className="mt-6 max-w-xl space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div>
                <Label>Your rating</Label>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={`Rate ${value} stars`}
                      onClick={() => setRating(value)}
                      className="text-stone-300 transition-colors hover:text-amber-400"
                    >
                      <Star
                        size={28}
                        className={value <= rating ? "text-amber-500" : ""}
                        fill={value <= rating ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviewComment">Your review (optional)</Label>
                <Input
                  id="reviewComment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the pizza?"
                />
              </div>

              <Button
                type="submit"
                disabled={reviewSubmitting}
                className="rounded-full bg-brand font-bold text-white hover:bg-brand-dark"
              >
                {reviewSubmitting ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Submit Review"
                )}
              </Button>
            </form>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {review.customerImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.customerImage}
                        alt={review.customerName}
                        className="size-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex size-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-brand">
                        {review.customerName?.trim().charAt(0).toUpperCase() || "C"}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-white">
                        {review.customerName}
                      </p>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <Star
                            key={value}
                            size={13}
                            className={
                              value <= review.rating
                                ? "text-amber-500"
                                : "text-stone-300"
                            }
                            fill={
                              value <= review.rating ? "currentColor" : "none"
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {user?.role === "customer" && user.id === review.customerId && (
                    <button
                      type="button"
                      aria-label="Delete my review"
                      onClick={() => handleDeleteReview(review.id)}
                      className="text-stone-400 transition-colors hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                {review.comment && (
                  <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
