import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import NotFound from "./pages/not-found";

import Login from "./pages/login";
import Register from "./pages/register";
import EmployeeDashboard from "./pages/employee-dashboard";
import ManagerDashboard from "./pages/manager-dashboard";
import CalendarView from "./pages/calendar-view";
import { AppLayout } from "./components/layout";

// function App() {
//   return <h1>App is working ✅</h1>;
// }

// Protected Route Wrapper
function ProtectedRoute({ component: Component, allowedRoles }: { component: React.ComponentType, allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      <Route path="/">
        <AppLayout>
          <ProtectedRoute component={EmployeeDashboard} />
        </AppLayout>
      </Route>

      <Route path="/calendar">
        <AppLayout>
          <ProtectedRoute component={CalendarView} />
        </AppLayout>
      </Route>

      <Route path="/manager">
        <AppLayout>
          <ProtectedRoute component={ManagerDashboard} allowedRoles={['manager']} />
        </AppLayout>
      </Route>

      <Route path="/manager/requests">
        <AppLayout>
          <ProtectedRoute component={ManagerDashboard} allowedRoles={['manager']} />
        </AppLayout>
      </Route>

      <Route>
        <AppLayout>
          <NotFound />
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AuthProvider>
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
