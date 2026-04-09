import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMyLeaves, useApplyLeave, useCancelLeave } from "@/hooks/use-leaves";
import { LeaveBadge } from "../components/leave-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { differenceInBusinessDays, parseISO } from "date-fns";
import { CalendarDays, Plane, Plus, AlertCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { data: leaves = [], isLoading } = useMyLeaves();
  const applyLeave = useApplyLeave();
  const cancelLeave = useCancelLeave();
  const { toast } = useToast();

  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [leaveType, setLeaveType] = useState("");

  const pendingLeaves = leaves.filter(l => l.status === "pending").length;
  const approvedLeaves = leaves.filter(l => l.status === "approved").length;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !leaveType) return;
    
    try {
      await applyLeave.mutateAsync({
        startDate,
        endDate,
        leaveType,
      });
      setIsApplyOpen(false);
      setStartDate("");
      setEndDate("");
      setLeaveType("");
      toast({ title: "Leave request submitted successfully." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed to apply", description: err.message });
    }
  };

  const handleCancel = async (id: number) => {
    if (confirm("Are you sure you want to cancel this leave request?")) {
      try {
        await cancelLeave.mutateAsync(id);
        toast({ title: "Leave cancelled." });
      } catch (err: any) {
        toast({ variant: "destructive", title: "Failed to cancel", description: err.message });
      }
    }
  };

  const calculatedDays = (startDate && endDate) 
    ? differenceInBusinessDays(parseISO(endDate), parseISO(startDate)) + 1 
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user?.name}. Here's your leave summary.</p>
        </div>
        
        <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl px-6 py-5 shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <Plus className="w-5 h-5 mr-2" />
              Apply Leave
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Request Leave</DialogTitle>
              <DialogDescription>Submit a new time-off request for manager approval.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleApply} className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Leave Type</Label>
                <Select value={leaveType} onValueChange={setLeaveType} required>
                  <SelectTrigger className="w-full py-5 rounded-xl border-slate-200">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vacation">Vacation</SelectItem>
                    <SelectItem value="sick">Sick Leave</SelectItem>
                    <SelectItem value="personal">Personal Leave</SelectItem>
                    <SelectItem value="bereavement">Bereavement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input 
                    type="date" 
                    required 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="py-5 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input 
                    type="date" 
                    required 
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="py-5 rounded-xl"
                  />
                </div>
              </div>

              {calculatedDays > 0 && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                  <CalendarDays className="w-5 h-5 text-primary" />
                  <div className="text-sm">
                    <span className="font-medium">Total Duration:</span> {calculatedDays} working day{calculatedDays !== 1 ? 's' : ''}
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button type="submit" disabled={applyLeave.isPending} className="w-full rounded-xl py-6">
                  {applyLeave.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card rounded-2xl border-none shadow-md overflow-hidden relative">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Plane className="w-24 h-24 text-primary" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Leave Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-display font-bold text-foreground">
              {user?.leaveBalance} <span className="text-2xl text-muted-foreground font-normal">days</span>
            </div>
            <p className="text-sm text-emerald-600 font-medium mt-2">Available for this year</p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pending</CardTitle>
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-display font-bold text-foreground">{pendingLeaves}</div>
            <p className="text-sm text-muted-foreground mt-2">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Approved</CardTitle>
              <CalendarDays className="w-5 h-5 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-display font-bold text-foreground">{approvedLeaves}</div>
            <p className="text-sm text-muted-foreground mt-2">Scheduled time off</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-none shadow-md glass-card overflow-hidden">
        <CardHeader className="border-b border-slate-100 bg-white/50 px-6 py-5">
          <CardTitle className="text-xl font-display">Leave History</CardTitle>
          <CardDescription>Your recent time-off requests and their status.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading history...</div>
          ) : leaves.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <CalendarDays className="w-12 h-12 text-slate-200 mb-4" />
              <h3 className="text-lg font-medium text-slate-700">No leaves requested yet</h3>
              <p className="text-slate-500">When you request time off, it will appear here.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="px-6 py-4">Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right px-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaves.map((leave) => (
                  <TableRow key={leave.id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="px-6 py-4 font-medium capitalize">{leave.leaveType}</TableCell>
                    <TableCell className="text-slate-600">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-slate-600">{leave.totalDays}</TableCell>
                    <TableCell>
                      <LeaveBadge status={leave.status} />
                    </TableCell>
                    <TableCell className="text-right px-6">
                      {leave.status === "pending" && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleCancel(leave.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4 mr-2" /> Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
