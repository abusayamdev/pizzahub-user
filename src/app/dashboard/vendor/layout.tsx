import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server-auth";

export default async function VendorDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?next=/dashboard/vendor");
  }

  if (session.user.role !== "vendor") {
    redirect("/unauthorized");
  }

  return children;
}
