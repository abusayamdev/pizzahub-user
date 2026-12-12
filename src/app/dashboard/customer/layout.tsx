import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server-auth";

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?next=/dashboard/customer");
  }

  if (session.user.role !== "customer") {
    redirect("/unauthorized");
  }

  return children;
}
