import { redirect } from "next/navigation";

import DashboardSidebar from "@/components/dashboard-sidebar";
import { getServerSession } from "@/lib/server-auth";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="lg:flex lg:gap-8">
        <DashboardSidebar user={session.user} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
