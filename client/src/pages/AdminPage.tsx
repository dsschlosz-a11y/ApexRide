import { useState, useEffect } from "react";
import { AdminStatCard } from "@/components/AdminStatCard";
import { DriverManagementTable } from "@/components/DriverManagementTable";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { RideHistoryCard } from "@/components/RideHistoryCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Car,
  Users,
  DollarSign,
  TrendingUp,
  Search,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";

export default function AdminPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    } else if (user && user.role !== "admin") {
      setLocation("/");
    }
  }, [isAuthenticated, user, setLocation]);

  if (!isAuthenticated || !user || user.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <Card className="p-8 max-w-md text-center space-y-4">
          <ShieldAlert className="h-16 w-16 text-destructive mx-auto" />
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">
            You do not have permission to access the admin panel.
          </p>
          <Button onClick={() => setLocation("/")} data-testid="button-go-home">
            Go to Home
          </Button>
        </Card>
      </div>
    );
  }

  const mockDrivers = [
    {
      id: "1",
      name: "Sipho Dlamini",
      email: "sipho@example.com",
      vehicle: "Toyota Corolla",
      licensePlate: "CA 456-789",
      status: "active" as const,
      totalTrips: "234",
      rating: "4.8",
    },
    {
      id: "2",
      name: "Thandi Nkosi",
      email: "thandi@example.com",
      vehicle: "Honda CR-V",
      licensePlate: "CA 789-012",
      status: "pending" as const,
      totalTrips: "0",
      rating: "0.0",
    },
    {
      id: "3",
      name: "Johan van der Merwe",
      email: "johan@example.com",
      vehicle: "BMW 3 Series",
      licensePlate: "CA 345-678",
      status: "active" as const,
      totalTrips: "156",
      rating: "4.9",
    },
  ];

  const mockRides = [
    {
      id: "1",
      date: "Oct 3, 2025 - 2:30 PM",
      pickupLocation: "Cape Town CBD",
      dropoffLocation: "Stellenbosch",
      fare: "185.50",
      status: "completed" as const,
      vehicleType: "ApexGo",
    },
    {
      id: "2",
      date: "Oct 3, 2025 - 1:15 PM",
      pickupLocation: "Somerset West",
      dropoffLocation: "Paarl",
      fare: "142.00",
      status: "completed" as const,
      vehicleType: "ApexXL",
    },
  ];

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-semibold">ApexRide Admin</h1>
        <ThemeToggle />
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminStatCard
              title="Active Rides"
              value="42"
              icon={Car}
              trend={{ value: "12%", positive: true }}
            />
            <AdminStatCard
              title="Online Drivers"
              value="87"
              icon={Users}
              trend={{ value: "5%", positive: true }}
            />
            <AdminStatCard
              title="Today's Revenue"
              value="R12,450"
              icon={DollarSign}
              trend={{ value: "8%", positive: true }}
            />
            <AdminStatCard
              title="Total Users"
              value="2,341"
              icon={TrendingUp}
              trend={{ value: "23%", positive: true }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Live Map</h2>
              <MapPlaceholder
                driverLocation={{ lat: -33.9200, lng: 18.4500 }}
                pickupLocation={{ lat: -33.9249, lng: 18.4241 }}
                className="h-96 rounded-lg"
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Recent Activity</h2>
              <div className="space-y-3">
                {mockRides.map((ride) => (
                  <RideHistoryCard
                    key={ride.id}
                    {...ride}
                    onClick={() => console.log("View ride:", ride.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <Tabs defaultValue="drivers" className="space-y-4">
            <TabsList>
              <TabsTrigger value="drivers" data-testid="tab-drivers">
                Driver Management
              </TabsTrigger>
              <TabsTrigger value="rides" data-testid="tab-rides">
                All Rides
              </TabsTrigger>
            </TabsList>

            <TabsContent value="drivers" className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search drivers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-drivers"
                  />
                </div>
                <Button data-testid="button-add-driver">Add Driver</Button>
              </div>

              <DriverManagementTable
                drivers={mockDrivers}
                onApprove={(id) => console.log("Approve driver:", id)}
                onSuspend={(id) => console.log("Suspend driver:", id)}
                onView={(id) => console.log("View driver:", id)}
              />
            </TabsContent>

            <TabsContent value="rides" className="space-y-4">
              <div className="space-y-3">
                {mockRides.map((ride) => (
                  <RideHistoryCard
                    key={ride.id}
                    {...ride}
                    onClick={() => console.log("View ride:", ride.id)}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
