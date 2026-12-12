import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-stone-200 text-stone-600",
  paid: "bg-green-100 text-green-800",
  free: "bg-stone-200 text-stone-600",
  premium: "bg-amber-500 text-white",
};

export default function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ?? "bg-stone-200 text-stone-600";

  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Badge className={`rounded-full font-bold ${style}`}>
      {label}
    </Badge>
  );
}
