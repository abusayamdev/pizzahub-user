"use client";

import { authClient } from "@/lib/auth-client";
import ProfileSettingsForm from "@/components/profile-settings-form";
import type { SessionUser } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorSettingsPage() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-stone-900 dark:text-white">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Update your name, business name and profile image.
        </p>
      </div>

      {isPending || !session?.user ? (
        <Skeleton className="h-80 max-w-xl rounded-3xl" />
      ) : (
        <ProfileSettingsForm
          user={session.user as unknown as SessionUser}
          showBusinessName
        />
      )}
    </div>
  );
}
