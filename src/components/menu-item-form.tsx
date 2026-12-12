"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { MENU_CATEGORIES, type MenuItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface MenuItemFormValues {
  name: string;
  description: string;
  price: number;
  category: string;
  location: string;
  imageUrl: string;
}

interface MenuItemFormProps {
  initialItem?: MenuItem | null;
  submitLabel: string;
  onSubmit: (values: MenuItemFormValues) => Promise<boolean>;
}

async function uploadToImgbb(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error("Image upload is not configured. Please paste an image URL instead.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const json = (await res.json()) as {
    success?: boolean;
    data?: { url?: string };
    error?: { message?: string };
  };

  if (!res.ok || !json?.data?.url) {
    throw new Error(json?.error?.message || "Image upload failed.");
  }

  return json.data.url;
}

const inputClassName = "h-11";

export default function MenuItemForm({
  initialItem = null,
  submitLabel,
  onSubmit,
}: MenuItemFormProps) {
  const [name, setName] = useState(initialItem?.name ?? "");
  const [description, setDescription] = useState(initialItem?.description ?? "");
  const [price, setPrice] = useState(
    initialItem ? String(initialItem.price) : "",
  );
  const [category, setCategory] = useState(
    initialItem?.category ?? MENU_CATEGORIES[0],
  );
  const [location, setLocation] = useState(initialItem?.location ?? "");
  const [imageUrl, setImageUrl] = useState(initialItem?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      setImageUrl(url);
      toast.success("Image uploaded successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        category,
        location: location.trim(),
        imageUrl: imageUrl.trim(),
      });
      if (!ok) setSubmitting(false);
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="itemName">Item Name</Label>
          <Input
            id="itemName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Margherita Blast"
            className={inputClassName}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="itemCategory">Category</Label>
          <select
            id="itemCategory"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 outline-none focus:border-brand dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          >
            {MENU_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemDescription">Description</Label>
        <textarea
          id="itemDescription"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the taste, toppings, size…"
          rows={4}
          required
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-brand dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="itemPrice">Price (৳)</Label>
          <Input
            id="itemPrice"
            type="number"
            min="1"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 450"
            className={inputClassName}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="itemLocation">Location (area / city)</Label>
          <Input
            id="itemLocation"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Dhanmondi, Dhaka"
            className={inputClassName}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemImageFile">Item Image</Label>
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-orange-200 bg-orange-50/60 p-4 dark:border-stone-700 dark:bg-stone-900">
          <div className="flex flex-wrap items-center gap-3">
            <UploadCloud size={20} className="text-brand" />
            <Input
              id="itemImageFile"
              type="file"
              accept="image/*"
              className="h-11 max-w-sm bg-white dark:bg-stone-900"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            {uploading && (
              <span className="flex items-center gap-2 text-sm font-semibold text-stone-500">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Uploading…
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Upload a file (via ImgBB), or paste an image URL below.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemImageUrl">Image URL</Label>
        <Input
          id="itemImageUrl"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
          className={inputClassName}
          required
        />
      </div>

      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="Menu item preview"
          className="h-40 w-full rounded-2xl object-cover"
        />
      )}

      <Button
        type="submit"
        disabled={submitting || uploading}
        className="w-full rounded-full bg-brand py-3 font-bold text-white hover:bg-brand-dark sm:w-auto sm:px-8"
      >
        {submitting ? (
          <>
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            Saving…
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}
