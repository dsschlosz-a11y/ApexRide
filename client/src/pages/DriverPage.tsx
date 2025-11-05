import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { LiveMap } from "@/components/LiveMap";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/lib/useWebSocket";
import { 
  verifySafetyPin, 
  verifyParcelPin, 
  updateDriverStatus, 
  getDriverRides,
  updateDriverBanking,
  acceptRide as acceptRideApi
} from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import type { Ride } from "@shared/schema";
import {
  DollarSign,
  Navigation,
  MapPin,
  User,
  Phone,
  TrendingUp,
  Shield,
  Package,
  CreditCard,
  Building2,
  Menu,
} from "lucide-react";

type DriverStatus = "offline" | "online" | "ride-request" | "active-ride";

export default function DriverPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, user, driver } = useAuth();
  const { toast } = useToast();
  const [driverStatus, setDriverStatus] = useState<DriverStatus>("offline");
  const [isOnline, setIsOnline] = useState(false);
  const [showSafetyPinModal, setShowSafetyPinModal] = useState(false);
  const [showParcelPinModal, setShowParcelPinModal] = useState(false);
  const [showBankingModal, setShowBankingModal] = useState(false);
  const [safetyPinInput, setSafetyPinInput] = useState("");
  const [parcelPinInput, setParcelPinInput] = useState("");
  const [currentRide, setCurrentRide] = useState<Ride | null>(null);
  const [isPinVerifying, setIsPinVerifying] = useState(false);
  const [pendingRideRequest, setPendingRideRequest] = useState<Ride | null>(null);
  
  // Banking details form
  const [bankingForm, setBankingForm] = useState({
    bankName: driver?.bankName || "",
    accountHolderName: driver?.accountHolderName || "",
    accountNumber: driver?.accountNumber || "",
    accountType: (driver?.accountType || "savings") as "savings" | "cheque",
    branchCode: driver?.branchCode || "",
  });

  // Fetch driver rides
  const { data: rides = [] } = useQuery<Ride[]>({
    queryKey: ['/api/rides/driver', driver?.userId],
    enabled: !!driver?.userId,
    queryFn: () => getDriverRides(driver!.userId),
  });

  // Calculate today's earnings
  const todayEarnings = rides
    .filter((ride) => {
      if (ride.status !== "completed" || !ride.completedAt) return false;
      const completedDate = new Date(ride.completedAt);
      const today = new Date();
      return (
        completedDate.getDate() === today.getDate() &&
        completedDate.getMonth() === today.getMonth() &&
        completedDate.getFullYear() === today.getFullYear()
      );
    })
    .reduce((sum, ride) => sum + parseFloat(ride.driverEarnings || "0"), 0);

  const todayTrips = rides.filter((ride) => {
    if (ride.status !== "completed" || !ride.completedAt) return false;
    const completedDate = new Date(ride.completedAt);
    const today = new Date();
    return (
      completedDate.getDate() === today.getDate() &&
      completedDate.getMonth() === today.getMonth() &&
      completedDate.getFullYear() === today.getFullYear()
    );
  }).length;

  // WebSocket for real-time updates
  useWebSocket({
    userId: user?.id,
    role: user?.role as 'driver',
    onMessage: (message) => {
      switch (message.type) {
        case 'new_ride_request':
          setPendingRideRequest(message.ride);
          setDriverStatus("ride-request");
          toast({
            title: "New Ride Request",
            description: "You have a new ride request!",
          });
          break;
        case 'ride_taken':
          if (pendingRideRequest?.id === message.rideId) {
            setPendingRideRequest(null);
            setDriverStatus("online");
            toast({
              title: "Ride Taken",
              description: "Another driver accepted this ride.",
            });
          }
          break;
        case 'ride_updated':
          queryClient.invalidateQueries({ queryKey: ['/api/rides/driver', driver?.userId] });
          break;
      }
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (isOnline: boolean) => updateDriverStatus(driver!.id, isOnline),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/drivers'] });
    },
  });

  const updateBankingMutation = useMutation({
    mutationFn: () => updateDriverBanking(driver!.id, bankingForm),
    onSuccess: (updatedDriver) => {
      // Update localStorage with new driver data
      localStorage.setItem("driver", JSON.stringify(updatedDriver));
      
      toast({
        title: "Banking Details Updated",
        description: "Your banking information has been saved successfully.",
      });
      setShowBankingModal(false);
      queryClient.invalidateQueries({ queryKey: ['/api/drivers'] });
      
      // Refresh page to update driver context
      window.location.reload();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update banking details.",
        variant: "destructive",
      });
    },
  });

  const handleGoOnline = (checked: boolean) => {
    setIsOnline(checked);
    setDriverStatus(checked ? "online" : "offline");
    if (driver) {
      updateStatusMutation.mutate(checked);
    }
  };

  const handleAcceptRide = async () => {
    if (!pendingRideRequest || !driver) return;
    
    try {
      const acceptedRide = await acceptRideApi(pendingRideRequest.id, driver.id);
      setCurrentRide(acceptedRide);
      setPendingRideRequest(null);
      setShowSafetyPinModal(true);
      setDriverStatus("active-ride");
      queryClient.invalidateQueries({ queryKey: ['/api/rides/driver', driver.userId] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to accept ride",
        variant: "destructive",
      });
    }
  };

  const handleVerifySafetyPin = async () => {
    if (!currentRide || !safetyPinInput) return;
    
    setIsPinVerifying(true);
    try {
      const result = await verifySafetyPin(currentRide.id, safetyPinInput);
      if (result.success) {
        toast({
          title: "PIN Verified",
          description: "Rider identity confirmed. You can start the trip.",
        });
        setShowSafetyPinModal(false);
        setSafetyPinInput("");
        if (result.ride) {
          setCurrentRide(result.ride);
        }
        queryClient.invalidateQueries({ queryKey: ['/api/rides/driver', driver?.userId] });
      } else {
        toast({
          title: "Invalid PIN",
          description: "Please check the PIN and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify PIN",
        variant: "destructive",
      });
    } finally {
      setIsPinVerifying(false);
    }
  };

  const handleVerifyParcelPin = async () => {
    if (!currentRide || !parcelPinInput) return;
    
    setIsPinVerifying(true);
    try {
      const result = await verifyParcelPin(currentRide.id, parcelPinInput);
      if (result.success) {
        toast({
          title: "Parcel Delivered",
          description: "Delivery confirmed successfully!",
        });
        setShowParcelPinModal(false);
        setParcelPinInput("");
        setDriverStatus("online");
        setCurrentRide(null);
        queryClient.invalidateQueries({ queryKey: ['/api/rides/driver', driver?.userId] });
      } else {
        toast({
          title: "Invalid PIN",
          description: "Please check the parcel PIN and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify parcel PIN",
        variant: "destructive",
      });
    } finally {
      setIsPinVerifying(false);
    }
  };

  const handleDeclineRide = () => {
    setPendingRideRequest(null);
    setDriverStatus("online");
  };

  const handleCompleteDropoff = () => {
    setDriverStatus("online");
    setCurrentRide(null);
    queryClient.invalidateQueries({ queryKey: ['/api/rides/driver', driver?.userId] });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="flex items-center justify-between p-4 border-b">
          <h1 className="text-2xl font-semibold">ApexRide Driver</h1>
          <ThemeToggle />
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-8 text-center space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Drive with ApexRide</h2>
              <p className="text-muted-foreground">
                Sign up to become a driver and start earning
              </p>
            </div>

            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={() => setLocation("/driver/signup")}
                data-testid="button-signup"
              >
                Become a Driver
              </Button>
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                onClick={() => setLocation("/login")}
                data-testid="button-login"
              >
                Log In
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              Looking for a ride?{" "}
              <button
                type="button"
                className="text-primary underline-offset-4 hover:underline"
                onClick={() => setLocation("/rider")}
                data-testid="link-rider"
              >
                Go to Rider App
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="flex items-center justify-between p-4 border-b">
          <h1 className="text-2xl font-semibold">ApexRide Driver</h1>
          <ThemeToggle />
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-8 text-center space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Driver Profile Required</h2>
              <p className="text-muted-foreground">
                Complete your driver profile to start accepting rides
              </p>
            </div>

            <Button
              className="w-full"
              onClick={() => setLocation("/driver/signup")}
              data-testid="button-complete-profile"
            >
              Complete Driver Profile
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-semibold">ApexRide Driver</h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" data-testid="button-driver-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <div className="flex flex-col gap-4 mt-8">
                <Button 
                  variant="destructive" 
                  className="w-full gap-2" 
                  data-testid="button-sos-driver"
                  asChild
                >
                  <a href="tel:0214807700">
                    <Phone className="h-4 w-4" />
                    SOS: 021 480 7700
                  </a>
                </Button>
                
                <div className="border-t pt-4 space-y-4">
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => setShowBankingModal(true)}
                    data-testid="button-banking-info"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Banking Info
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => {
                      localStorage.removeItem("auth");
                      setLocation("/");
                    }}
                    data-testid="button-logout-driver"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 relative">
          <LiveMap
            pickupLocation={(currentRide || pendingRideRequest) ? { 
              lat: parseFloat((currentRide || pendingRideRequest)!.pickupLat), 
              lng: parseFloat((currentRide || pendingRideRequest)!.pickupLng) 
            } : undefined}
            dropoffLocation={(currentRide || pendingRideRequest) ? { 
              lat: parseFloat((currentRide || pendingRideRequest)!.dropoffLat), 
              lng: parseFloat((currentRide || pendingRideRequest)!.dropoffLng) 
            } : undefined}
            driverLocation={{ lat: -33.9200, lng: 18.4500 }}
            className="h-full"
          />
        </div>

        <div className="lg:w-[450px] bg-card border-l overflow-y-auto">
          <div className="p-6 space-y-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Status</p>
                  <Badge
                    variant={isOnline ? "default" : "secondary"}
                    className="mt-1"
                  >
                    {isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>
                <Switch
                  checked={isOnline}
                  onCheckedChange={handleGoOnline}
                  data-testid="switch-online-status"
                />
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-sm">Today's Earnings</span>
                </div>
                <p className="text-2xl font-semibold" data-testid="text-today-earnings">
                  R{todayEarnings.toFixed(2)}
                </p>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">Trips Today</span>
                </div>
                <p className="text-2xl font-semibold" data-testid="text-today-trips">
                  {todayTrips}
                </p>
              </Card>
            </div>

            <Card className="p-4">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowBankingModal(true)}
                data-testid="button-banking-details"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                {driver.bankName ? "Update Banking Details" : "Add Banking Details"}
              </Button>
              {driver.bankName && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  {driver.bankName} - {driver.accountType}
                </p>
              )}
            </Card>

            {driverStatus === "offline" && (
              <Card className="p-6">
                <div className="text-center space-y-4">
                  <div className="text-4xl">🚗</div>
                  <div>
                    <p className="font-semibold">You're Offline</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Go online to start receiving ride requests
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {driverStatus === "online" && (
              <Card className="p-6">
                <div className="text-center space-y-4">
                  <div className="text-4xl">👀</div>
                  <div>
                    <p className="font-semibold">Waiting for Rides</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      You'll be notified when a ride request comes in
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {driverStatus === "ride-request" && pendingRideRequest && (
              <>
                <h2 className="text-xl font-semibold">New Ride Request</h2>
                <Card className="p-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">Ride Request</p>
                      <p className="text-sm text-muted-foreground">
                        {pendingRideRequest.serviceType === "parcel" ? "Parcel Delivery" : "Passenger Ride"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t">
                    {pendingRideRequest.recipientName && (
                      <div className="flex items-start gap-2 p-3 bg-primary/10 rounded-lg">
                        <User className="h-5 w-5 mt-0.5 text-primary" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Ride for Someone Else</p>
                          <p className="text-sm text-muted-foreground">
                            {pendingRideRequest.recipientName}
                          </p>
                          {pendingRideRequest.recipientPhone && (
                            <p className="text-sm text-muted-foreground">
                              {pendingRideRequest.recipientPhone}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Pickup</p>
                        <p className="text-sm text-muted-foreground">
                          {pendingRideRequest.pickupLocation}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Navigation className="h-5 w-5 mt-0.5 text-destructive" />
                      <div>
                        <p className="text-sm font-medium">Dropoff</p>
                        <p className="text-sm text-muted-foreground">
                          {pendingRideRequest.dropoffLocation}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-baseline mb-1">
                      <p className="text-sm text-muted-foreground">Your earnings</p>
                      <p className="text-2xl font-semibold">R{parseFloat(pendingRideRequest.driverEarnings).toFixed(2)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Total fare: R{parseFloat(pendingRideRequest.fare).toFixed(2)}
                    </p>
                  </div>
                </Card>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={handleDeclineRide}
                    data-testid="button-decline-ride"
                  >
                    Decline
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleAcceptRide}
                    data-testid="button-accept-ride"
                  >
                    Accept Ride
                  </Button>
                </div>
              </>
            )}

            {driverStatus === "active-ride" && currentRide && (
              <>
                <h2 className="text-xl font-semibold">Active Trip</h2>
                <Card className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                        {currentRide.serviceType === "parcel" ? (
                          <Package className="h-6 w-6" />
                        ) : (
                          <User className="h-6 w-6" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">
                          {currentRide.serviceType === "parcel" ? "Parcel Delivery" : "Passenger Trip"}
                        </p>
                        <p className="text-sm text-muted-foreground">{currentRide.vehicleType}</p>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      data-testid="button-call-passenger"
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="pt-3 border-t space-y-3">
                    {currentRide.recipientName && (
                      <div className="flex items-start gap-2 p-3 bg-primary/10 rounded-lg">
                        <User className="h-5 w-5 mt-0.5 text-primary" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Passenger</p>
                          <p className="text-sm text-muted-foreground">
                            {currentRide.recipientName}
                          </p>
                          {currentRide.recipientPhone && (
                            <p className="text-sm text-muted-foreground">
                              {currentRide.recipientPhone}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Pickup Location</p>
                        <p className="text-sm text-muted-foreground">
                          {currentRide.pickupLocation}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Navigation className="h-5 w-5 mt-0.5 text-destructive" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Dropoff Location</p>
                        <p className="text-sm text-muted-foreground">
                          {currentRide.dropoffLocation}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-baseline">
                      <p className="text-sm text-muted-foreground">Your earnings</p>
                      <p className="text-2xl font-semibold">R{parseFloat(currentRide.driverEarnings).toFixed(2)}</p>
                    </div>
                  </div>
                </Card>

                <div className="space-y-3">
                  {currentRide.serviceType === "parcel" ? (
                    <Button
                      className="w-full"
                      onClick={() => setShowParcelPinModal(true)}
                      data-testid="button-deliver-parcel"
                    >
                      <Package className="h-4 w-4 mr-2" />
                      Deliver Parcel
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleCompleteDropoff}
                      data-testid="button-dropoff-complete"
                    >
                      Complete Dropoff
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showSafetyPinModal} onOpenChange={setShowSafetyPinModal}>
        <DialogContent data-testid="modal-safety-pin">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Verify Rider Safety PIN
            </DialogTitle>
            <DialogDescription>
              Ask the rider for their safety PIN to confirm their identity before starting the trip.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Enter 4-digit PIN</label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="0000"
                value={safetyPinInput}
                onChange={(e) => setSafetyPinInput(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-widest"
                data-testid="input-safety-pin"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowSafetyPinModal(false);
                  setSafetyPinInput("");
                }}
                data-testid="button-cancel-pin"
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleVerifySafetyPin}
                disabled={safetyPinInput.length !== 4 || isPinVerifying}
                data-testid="button-verify-safety-pin"
              >
                {isPinVerifying ? "Verifying..." : "Verify PIN"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showParcelPinModal} onOpenChange={setShowParcelPinModal}>
        <DialogContent data-testid="modal-parcel-pin">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Confirm Parcel Delivery
            </DialogTitle>
            <DialogDescription>
              Ask the recipient for their parcel PIN to confirm successful delivery.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Enter 4-digit Parcel PIN</label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="0000"
                value={parcelPinInput}
                onChange={(e) => setParcelPinInput(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-widest"
                data-testid="input-parcel-pin"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowParcelPinModal(false);
                  setParcelPinInput("");
                }}
                data-testid="button-cancel-parcel"
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleVerifyParcelPin}
                disabled={parcelPinInput.length !== 4 || isPinVerifying}
                data-testid="button-verify-parcel-pin"
              >
                {isPinVerifying ? "Verifying..." : "Confirm Delivery"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showBankingModal} onOpenChange={setShowBankingModal}>
        <DialogContent data-testid="modal-banking-details">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Banking Details
            </DialogTitle>
            <DialogDescription>
              Update your banking information for receiving payments
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Select
                value={bankingForm.bankName}
                onValueChange={(value) => setBankingForm({ ...bankingForm, bankName: value })}
              >
                <SelectTrigger id="bankName" data-testid="select-bank-name">
                  <SelectValue placeholder="Select your bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard Bank">Standard Bank</SelectItem>
                  <SelectItem value="First National Bank (FNB)">First National Bank (FNB)</SelectItem>
                  <SelectItem value="ABSA">ABSA</SelectItem>
                  <SelectItem value="Nedbank">Nedbank</SelectItem>
                  <SelectItem value="Capitec Bank">Capitec Bank</SelectItem>
                  <SelectItem value="African Bank">African Bank</SelectItem>
                  <SelectItem value="Investec">Investec</SelectItem>
                  <SelectItem value="Discovery Bank">Discovery Bank</SelectItem>
                  <SelectItem value="TymeBank">TymeBank</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountHolderName">Account Holder Name</Label>
              <Input
                id="accountHolderName"
                value={bankingForm.accountHolderName}
                onChange={(e) => setBankingForm({ ...bankingForm, accountHolderName: e.target.value })}
                placeholder="Full name as per bank account"
                data-testid="input-account-holder"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountType">Account Type</Label>
              <Select
                value={bankingForm.accountType}
                onValueChange={(value) => setBankingForm({ ...bankingForm, accountType: value as "savings" | "cheque" })}
              >
                <SelectTrigger id="accountType" data-testid="select-account-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                value={bankingForm.accountNumber}
                onChange={(e) => setBankingForm({ ...bankingForm, accountNumber: e.target.value.replace(/\D/g, "") })}
                placeholder="Enter account number"
                data-testid="input-account-number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="branchCode">Branch Code</Label>
              <Input
                id="branchCode"
                value={bankingForm.branchCode}
                onChange={(e) => setBankingForm({ ...bankingForm, branchCode: e.target.value.replace(/\D/g, "") })}
                placeholder="Enter branch code"
                data-testid="input-branch-code"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowBankingModal(false)}
                data-testid="button-cancel-banking"
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => updateBankingMutation.mutate()}
                disabled={!bankingForm.bankName || !bankingForm.accountHolderName || !bankingForm.accountNumber || !bankingForm.branchCode}
                data-testid="button-save-banking"
              >
                {updateBankingMutation.isPending ? "Saving..." : "Save Details"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
