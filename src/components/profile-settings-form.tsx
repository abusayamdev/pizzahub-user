"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfileSettingsForm({
  user,
  showBusinessName,
}: {
  user: SessionUser;
  showBusinessName: boolean;
}) {
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [imageUrl, setImageUrl] = useState(user.image ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const body: Record<string, string> = { name: name.trim() };
      if (showBusinessName) {
        body.businessName = businessName.trim();
      }

      const { status, json } = await api.patch<{
        success: boolean;
        message?: string;
      }>("/api/profile", body);

      if (status !== 200) {
        toast.error(json?.message || "Could not update your profile.");
        return;
      }

      // Profile image is managed by BetterAuth's own update endpoint
      const trimmedImage = imageUrl.trim();
      if (trimmedImage !== (user.image ?? "")) {
        const { error } = await authClient.updateUser({
          image: trimmedImage === "" ? undefined : trimmedImage,
        });
        if (error) {
          toast.error(error.message || "Profile saved, but image update failed.");
          return;
        }
      }

      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Could not update your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="space-y-2">
        <Label htmlFor="profileName">Full Name</Label>
        <Input
          id="profileName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="h-11"
          required
        />
      </div>

      {showBusinessName && (
        <div className="space-y-2">
          <Label htmlFor="businessName">Business Name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Slice House Dhanmondi"
            className="h-11"
          />
          <p className="text-xs text-stone-500">
            Shown to customers as your restaurant name. Leave empty to clear.
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="profileImage">
          Profile Image URL <span className="text-stone-400">(optional)</span>
        </Label>
        <Input
          id="profileImage"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
          className="h-11"
        />
      </div>

      <div className="rounded-2xl bg-orange-50 px-4 py-3 text-xs leading-5 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
        Role, block status and subscription plan are managed securely by
        PizzaHub and cannot be changed here.
      </div>

      <Button
        type="submit"
        disabled={saving}
        className="rounded-full bg-brand px-8 font-bold text-white hover:bg-brand-dark"
      >
        {saving ? (
          <>
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            Saving…
          </>
        ) : (
          "Save Changes"
        )}
      </Button>
    </form>
  );
}
