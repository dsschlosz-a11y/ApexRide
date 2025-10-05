import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/lib/auth";
import { WhatsAppSupport } from "@/components/WhatsAppSupport";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import RiderPage from "@/pages/RiderPage";
import RiderSignupPage from "@/pages/RiderSignupPage";
import DriverPage from "@/pages/DriverPage";
import DriverSignupPage from "@/pages/DriverSignupPage";
import AdminPage from "@/pages/AdminPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/rider/signup" component={RiderSignupPage} />
      <Route path="/rider" component={RiderPage} />
      <Route path="/driver/signup" component={DriverSignupPage} />
      <Route path="/driver" component={DriverPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <WhatsAppSupport />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
