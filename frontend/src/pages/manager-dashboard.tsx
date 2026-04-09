import { useState } from "react";
import { useDashboardAnalytics } from "@/hooks/use-analytics";
import { usePendingRequests, useApproveLeave, useRejectLeave } from "@/hooks/use-manager";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { LeaveBadge } from "../components/leave-badge";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import { Users, FileText, CheckCircle, Clock, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ManagerDashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useDashboardAnalytics();
  const { data: requests = [], isLoading: requestsLoading } = usePendingRequests();
  const approveLeave = useApproveLeave();
  const rejectLeave = useRejectLeave();
  const { toast } = useToast();

  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [comment, setComment] = useState("");

  const handleActionSubmit = async () => {
    if (!selectedRequest || !actionType) return;
    if (actionType === "reject" && !comment.trim()) {
      toast({ variant: "destructive", title: "Comment required for rejection" });
      return;
    }

    try {
      if (actionType === "approve") {
        await approveLeave.mutateAsync({ id: selectedRequest.id, managerComment: comment });
        toast({ title: "Request approved successfully" });
      } else {
        await rejectLeave.mutateAsync({ id: selectedRequest.id, managerComment: comment });
        toast({ title: "Request rejected" });
      }
      setSelectedRequest(null);
      setActionType(null);
      setComment("");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Action failed", description: err.message });
    }
  };

  const openActionModal = (request: any, type: "approve" | "reject") => {
    setSelectedRequest(request);
    setActionType(type);
    setComment("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Manager Dashboard</h1>
        <p className="text-muted-foreground mt-1">Company-wide leave overview and pending approvals.</p>
      </div>

      {!analyticsLoading && analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Card className="rounded-2xl border-none shadow-sm glass-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Employees</p>
                <h3 className="text-2xl font-bold">{analytics.totalEmployees}</h3>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-none shadow-sm glass-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Leaves</p>
                <h3 className="text-2xl font-bold">{analytics.totalLeaves}</h3>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-none shadow-sm glass-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Approved</p>
                <h3 className="text-2xl font-bold">{analytics.approvedLeaves}</h3>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-none shadow-sm glass-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Pending</p>
                <h3 className="text-2xl font-bold">{analytics.pendingLeaves}</h3>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!analyticsLoading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="rounded-2xl border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Leave Type Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.leaveTypeDistribution} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Monthly Leave Trends</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.monthlyLeaveCount} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="rounded-2xl border-none shadow-md overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle className="text-xl">Action Required</CardTitle>
          <CardDescription>Pending requests that need your review.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {requestsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <CheckCircle className="w-12 h-12 text-emerald-200 mb-4" />
              <h3 className="text-lg font-medium text-slate-700">All caught up!</h3>
              <p className="text-slate-500">There are no pending requests to review.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-6 py-4">Employee</TableHead>
                  <TableHead>Leave Details</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right px-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="px-6 py-4 font-medium">
                      <div>{req.user?.name}</div>
                      <div className="text-xs text-muted-foreground font-normal">{req.user?.email}</div>
                    </TableCell>
                    <TableCell>
                      <div>{new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}</div>
                      <div className="text-xs text-muted-foreground">{req.totalDays} days</div>
                    </TableCell>
                    <TableCell className="capitalize">{req.leaveType}</TableCell>
                    <TableCell className="text-right px-6">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
                          onClick={() => openActionModal(req, "approve")}
                        >
                          <Check className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                          onClick={() => openActionModal(req, "reject")}
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve" ? "Approve Leave Request" : "Reject Leave Request"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="font-semibold">{selectedRequest?.user?.name}</span> requested {selectedRequest?.totalDays} days off for <span className="capitalize">{selectedRequest?.leaveType}</span>.
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Add a comment {actionType === "reject" && <span className="text-red-500">*</span>}
              </label>
              <Textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional notes for the employee..."
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSelectedRequest(null)}>Cancel</Button>
            <Button 
              className={actionType === "reject" ? "bg-red-600 hover:bg-red-700" : ""}
              onClick={handleActionSubmit}
              disabled={approveLeave.isPending || rejectLeave.isPending}
            >
              {approveLeave.isPending || rejectLeave.isPending ? "Processing..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
