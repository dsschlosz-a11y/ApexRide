import { useState } from "react";
import { useLocation } from "wouter";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { verifySafetyPin, verifyParcelPin } from "@/lib/api";
import {
  DollarSign,
  Navigation,
  MapPin,
  User,
  Phone,
  TrendingUp,
  Shield,
  Package,
} from "lucide-react";

type DriverStatus = "offline" | "online" | "ride-request" | "active-ride";

export default function DriverPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [driverStatus, setDriverStatus] = useState<DriverStatus>("offline");
  const [isOnline, setIsOnline] = useState(false);
  const [showSafetyPinModal, setShowSafetyPinModal] = useState(false);
  const [showParcelPinModal, setShowParcelPinModal] = useState(false);
  const [safetyPinInput, setSafetyPinInput] = useState("");
  const [parcelPinInput, setParcelPinInput] = useState("");
  const [currentRideId, setCurrentRideId] = useState<string | null>(null);
  const [isPinVerifying, setIsPinVerifying] = useState(false);
  const [isParcelDelivery, setIsParcelDelivery] = useState(false);

  const handleGoOnline = (checked: boolean) => {
    setIsOnline(checked);
    setDriverStatus(checked ? "online" : "offline");
    console.log(checked ? "Driver went online" : "Driver went offline");
  };

  const handleAcceptRide = () => {
    console.log("Accept ride");
    setCurrentRideId("demo-ride-123");
    setIsParcelDelivery(Math.random() > 0.5);
    setShowSafetyPinModal(true);
    setDriverStatus("active-ride");
  };

  const handleVerifySafetyPin = async () => {
    if (!currentRideId || !safetyPinInput) return;
    
    setIsPinVerifying(true);
    try {
      const result = await verifySafetyPin(currentRideId, safetyPinInput);
      if (result.success) {
        toast({
          title: "PIN Verified",
          description: "Rider identity confirmed. You can start the trip.",
        });
        setShowSafetyPinModal(false);
        setSafetyPinInput("");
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
    if (!currentRideId || !parcelPinInput) return;
    
    setIsPinVerifying(true);
    try {
      const result = await verifyParcelPin(currentRideId, parcelPinInput);
      if (result.success) {
        toast({
          title: "Parcel Delivered",
          description: "Delivery confirmed successfully!",
        });
        setShowParcelPinModal(false);
        setParcelPinInput("");
        setDriverStatus("online");
        setCurrentRideId(null);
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
    console.log("Decline ride");
    setDriverStatus("online");
  };

  const handleCompletePickup = () => {
    console.log("Passenger picked up");
  };

  const handleCompleteDropoff = () => {
    console.log("Trip completed");
    setDriverStatus("online");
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

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-semibold">ApexRide Driver</h1>
        <ThemeToggle />
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 relative">
          <MapPlaceholder
            pickupLocation={driverStatus === "active-ride" ? { lat: -33.9249, lng: 18.4241 } : undefined}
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
                  R342.50
                </p>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">Trips Today</span>
                </div>
                <p className="text-2xl font-semibold" data-testid="text-today-trips">
                  8
                </p>
              </Card>
            </div>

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
                  <Button
                    variant="outline"
                    onClick={() => setDriverStatus("ride-request")}
                    data-testid="button-simulate-request"
                  >
                    Simulate Ride Request
                  </Button>
                </div>
              </Card>
            )}

            {driverStatus === "ride-request" && (
              <>
                <h2 className="text-xl font-semibold">New Ride Request</h2>
                <Card className="p-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">Sarah Johnson</p>
                      <p className="text-sm text-muted-foreground">4.8 rating</p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Pickup</p>
                        <p className="text-sm text-muted-foreground">
                          V&A Waterfront, Cape Town
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          2.3 km away
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Navigation className="h-5 w-5 mt-0.5 text-destructive" />
                      <div>
                        <p className="text-sm font-medium">Dropoff</p>
                        <p className="text-sm text-muted-foreground">
                          Stellenbosch Central
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t">
                    <p className="text-2xl font-semibold">R45.00</p>
                    <p className="text-sm text-muted-foreground">Estimated fare</p>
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

            {driverStatus === "active-ride" && (
              <>
                <h2 className="text-xl font-semibold">Active Trip</h2>
                <Card className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-semibold">Sarah Johnson</p>
                        <p className="text-sm text-muted-foreground">4.8 rating</p>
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
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 mt-0.5 text-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Pickup Location</p>
                        <p className="text-sm text-muted-foreground">
                          V&A Waterfront, Cape Town
                        </p>
                      </div>
                      <Badge>2 min</Badge>
                    </div>
                    <div className="flex items-start gap-2">
                      <Navigation className="h-5 w-5 mt-0.5 text-destructive" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Dropoff Location</p>
                        <p className="text-sm text-muted-foreground">
                          Stellenbosch Central
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t">
                    <p className="text-2xl font-semibold">R45.00</p>
                    <p className="text-sm text-muted-foreground">Trip fare</p>
                  </div>
                </Card>

                <div className="space-y-3">
                  <Button
                    className="w-full"
                    onClick={handleCompletePickup}
                    data-testid="button-pickup-complete"
                  >
                    Confirm Pickup
                  </Button>
                  {isParcelDelivery ? (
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
    </div>
  );
}
