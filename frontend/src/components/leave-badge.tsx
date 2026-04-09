import { Badge } from "../components/ui/badge";

export function LeaveBadge({ status }: { status: string }) {
  switch (status.toLowerCase()) {
    case "approved":
      return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-200">Approved</Badge>;
    case "pending":
      return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-200">Pending</Badge>;
    case "rejected":
      return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-200">Rejected</Badge>;
    case "cancelled":
      return <Badge variant="secondary" className="text-slate-500">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
