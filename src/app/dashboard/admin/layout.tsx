import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server-auth";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?next=/dashboard/admin");
  }

  if (session.user.role !== "admin") {
    redirect("/unauthorized");
  }

  return children;
}
