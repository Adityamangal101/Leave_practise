import { useCalendarLeaves } from "@/hooks/use-leaves";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { LeaveBadge } from "../components/leave-badge";
import { CalendarDays, Users } from "lucide-react";
import { format, parseISO, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";

export default function CalendarView() {
  const { data: leaves = [], isLoading } = useCalendarLeaves();
  
  // Sort leaves by start date
  const sortedLeaves = [...leaves].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  
  const today = new Date();
  const currentMonthLeaves = sortedLeaves.filter(l => 
    isSameMonth(parseISO(l.startDate), today) || isSameMonth(parseISO(l.endDate), today)
  );
  const upcomingLeaves = sortedLeaves.filter(l => 
    new Date(l.startDate) > endOfMonth(today)
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Team Calendar</h1>
        <p className="text-muted-foreground mt-1">See who is out of office this month and beyond.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-2xl border-none shadow-md overflow-hidden glass-card">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center gap-3">
              <CalendarDays className="w-5 h-5 text-primary" />
              <CardTitle className="text-xl m-0">{format(today, "MMMM yyyy")} Time Off</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading calendar...</div>
              ) : currentMonthLeaves.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center">
                  <Users className="w-12 h-12 text-slate-200 mb-4" />
                  <h3 className="text-lg font-medium text-slate-700">Everyone's here!</h3>
                  <p className="text-slate-500">No approved leaves for this month.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {currentMonthLeaves.map((leave) => (
                    <div key={leave.id} className="p-6 hover:bg-slate-50/50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                          {leave.user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground text-lg">{leave.user?.name}</h4>
                          <p className="text-muted-foreground text-sm flex items-center gap-2">
                            <span>{format(parseISO(leave.startDate), "MMM d")} - {format(parseISO(leave.endDate), "MMM d, yyyy")}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                            <span className="capitalize">{leave.leaveType}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-slate-700">{leave.totalDays} Days</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl border-none shadow-md glass-card">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">Upcoming Later</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {upcomingLeaves.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">No upcoming leaves scheduled.</div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {upcomingLeaves.map((leave) => (
                    <div key={leave.id} className="p-4 flex flex-col gap-1">
                      <span className="font-medium text-sm text-foreground">{leave.user?.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(leave.startDate), "MMM d, yyyy")} ({leave.totalDays} days)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
