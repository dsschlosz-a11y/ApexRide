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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Car,
  Users,
  DollarSign,
  TrendingUp,
  Search,
  ShieldAlert,
  Building2,
  CreditCard,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const maskAccountNumber = (accountNumber: string) => {
  if (!accountNumber || accountNumber.length < 4) return accountNumber;
  const firstTwo = accountNumber.substring(0, 2);
  const lastThree = accountNumber.substring(accountNumber.length - 3);
  const maskedMiddle = 'x'.repeat(Math.max(accountNumber.length - 5, 4));
  return `${firstTwo}${maskedMiddle}${lastThree}`;
};

export default function AdminPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<any>(null);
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
      bankName: "FNB",
      accountHolderName: "Sipho Dlamini",
      accountNumber: "6212345678789",
      accountType: "savings",
      branchCode: "250655",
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
      bankName: "Standard Bank",
      accountHolderName: "Thandi Nkosi",
      accountNumber: "1098765432456",
      accountType: "cheque",
      branchCode: "051001",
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
      bankName: "Capitec",
      accountHolderName: "Johan van der Merwe",
      accountNumber: "1456789012234",
      accountType: "savings",
      branchCode: "470010",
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
                onView={(id) => {
                  const driver = mockDrivers.find(d => d.id === id);
                  setSelectedDriver(driver);
                  setShowDriverModal(true);
                }}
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

      <Dialog open={showDriverModal} onOpenChange={setShowDriverModal}>
        <DialogContent className="max-w-2xl" data-testid="modal-driver-details">
          <DialogHeader>
            <DialogTitle>Driver Details</DialogTitle>
            <DialogDescription>
              Complete driver information including banking details for payouts
            </DialogDescription>
          </DialogHeader>
          
          {selectedDriver && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium" data-testid="text-driver-name">{selectedDriver.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium" data-testid="text-driver-email">{selectedDriver.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge
                      variant={
                        selectedDriver.status === "active"
                          ? "default"
                          : selectedDriver.status === "pending"
                          ? "secondary"
                          : "destructive"
                      }
                      data-testid="badge-driver-status"
                    >
                      {selectedDriver.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Rating</p>
                    <p className="font-medium" data-testid="text-driver-rating">{selectedDriver.rating} ⭐</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Vehicle Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Vehicle</p>
                    <p className="font-medium" data-testid="text-driver-vehicle">{selectedDriver.vehicle}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">License Plate</p>
                    <p className="font-medium" data-testid="text-driver-plate">{selectedDriver.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Trips</p>
                    <p className="font-medium" data-testid="text-driver-trips">{selectedDriver.totalTrips}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold text-sm text-muted-foreground">Banking Information</h3>
                </div>
                <Card className="p-4 bg-muted">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Bank Name</p>
                      <p className="font-medium" data-testid="text-bank-name">{selectedDriver.bankName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Account Holder</p>
                      <p className="font-medium" data-testid="text-account-holder">{selectedDriver.accountHolderName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Account Type</p>
                      <p className="font-medium capitalize" data-testid="text-account-type">{selectedDriver.accountType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Account Number</p>
                      <p className="font-medium font-mono" data-testid="text-account-number">{maskAccountNumber(selectedDriver.accountNumber)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Branch Code</p>
                      <p className="font-medium" data-testid="text-branch-code">{selectedDriver.branchCode}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t flex items-start gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <p className="text-sm text-muted-foreground">
                      Use this information for driver payouts. Verify all details are correct before processing payments.
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
