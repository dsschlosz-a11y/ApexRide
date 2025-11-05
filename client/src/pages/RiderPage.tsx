import { useState, useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { LiveMap } from "@/components/LiveMap";
import { RideTypeCard } from "@/components/RideTypeCard";
import { DriverCard } from "@/components/DriverCard";
import { RideStatusTimeline } from "@/components/RideStatusTimeline";
import { PaymentMethodSelector } from "@/components/PaymentMethodSelector";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, Clock, TrendingUp, Menu, Phone } from "lucide-react";
import sedanImg from "@assets/generated_images/Sedan_car_illustration_8cba038c.png";
import suvImg from "@assets/generated_images/SUV_car_illustration_c791132b.png";
import luxuryImg from "@assets/generated_images/Luxury_car_illustration_7dc10314.png";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useWebSocket } from "@/lib/useWebSocket";
import { createRide, updateRide } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Ride, Driver, User } from "@shared/schema";
import { calculateFare, isPeakPeriod } from "@shared/pricing";

type RideStatus = "booking" | "waiting" | "active" | "completed";

export default function RiderPage() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [rideStatus, setRideStatus] = useState<RideStatus>("booking");
  const [selectedRideType, setSelectedRideType] = useState<"ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium">("ApexGo");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"cash" | "card">("cash");
  const [selectedServiceType, setSelectedServiceType] = useState<"standard" | "parcel">("standard");
  const [bookingFor, setBookingFor] = useState<"self" | "other">("self");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupCoords, setPickupCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [currentRide, setCurrentRide] = useState<Ride | null>(null);
  const [assignedDriver, setAssignedDriver] = useState<Driver | null>(null);
  const [assignedDriverUser, setAssignedDriverUser] = useState<User | null>(null);
  const [isCreatingRide, setIsCreatingRide] = useState(false);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [safetyPin, setSafetyPin] = useState<string | null>(null);
  const [parcelPin, setParcelPin] = useState<string | null>(null);

  const handleWebSocketMessage = useCallback((message: any) => {
    if (message.type === "ride_accepted" && currentRide && message.ride.id === currentRide.id) {
      setCurrentRide(message.ride);
      setAssignedDriver(message.driver);
      setAssignedDriverUser(message.driverUser);
      setRideStatus("active");
      if (message.safetyPin) {
        setSafetyPin(message.safetyPin);
      }
      if (message.parcelPin) {
        setParcelPin(message.parcelPin);
      }
      if (message.driver?.currentLat && message.driver?.currentLng) {
        setDriverLocation({
          lat: parseFloat(message.driver.currentLat),
          lng: parseFloat(message.driver.currentLng),
        });
      }
      toast({
        title: "Driver Accepted!",
        description: `${message.driverUser?.name} is on the way`,
      });
    } else if (message.type === "ride_updated" && currentRide && message.ride.id === currentRide.id) {
      setCurrentRide(message.ride);
    } else if (message.type === "driver_location_update" && currentRide?.driverId === message.driverId) {
      setDriverLocation({
        lat: message.location.lat,
        lng: message.location.lng,
      });
    } else if (message.type === "safety_pin_verified" && currentRide && message.ride.id === currentRide.id) {
      setCurrentRide(message.ride);
      toast({
        title: "Safety PIN Verified",
        description: "Driver has confirmed your identity. Enjoy your ride!",
      });
    } else if (message.type === "parcel_delivered" && currentRide && message.ride.id === currentRide.id) {
      setCurrentRide(message.ride);
      setRideStatus("completed");
      toast({
        title: "Parcel Delivered",
        description: "Your parcel has been successfully delivered!",
      });
    }
  }, [currentRide, toast]);

  const { isConnected } = useWebSocket({
    userId: user?.id,
    role: "rider",
    onMessage: handleWebSocketMessage,
  });


  const currentFare = useMemo(() => {
    return calculateFare(selectedRideType);
  }, [selectedRideType]);

  const isPeak = isPeakPeriod();

  const handleRequestRide = async () => {
    if (!user || !pickupCoords || !dropoffCoords) return;
    
    const distance = calculateDistance(pickupCoords.lat, pickupCoords.lng, dropoffCoords.lat, dropoffCoords.lng);
    
    setIsCreatingRide(true);
    try {
      const ride = await createRide({
        riderId: user.id,
        pickupLocation: pickup,
        pickupLat: pickupCoords.lat.toString(),
        pickupLng: pickupCoords.lng.toString(),
        dropoffLocation: dropoff,
        dropoffLat: dropoffCoords.lat.toString(),
        dropoffLng: dropoffCoords.lng.toString(),
        vehicleType: selectedRideType,
        distance: distance.toString(),
        paymentMethod: selectedPaymentMethod,
        serviceType: selectedServiceType,
        recipientName: bookingFor === "other" ? recipientName : undefined,
        recipientPhone: bookingFor === "other" ? recipientPhone : undefined,
      });
      
      setCurrentRide(ride);
      setRideStatus("waiting");
      toast({
        title: "Ride Requested",
        description: bookingFor === "other" 
          ? `Finding a driver for ${recipientName}...` 
          : "Finding a driver nearby...",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create ride",
        variant: "destructive",
      });
    } finally {
      setIsCreatingRide(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleCompleteRide = async () => {
    if (!currentRide) return;
    
    try {
      await updateRide(currentRide.id, {
        status: "completed",
      });
      setRideStatus("completed");
      toast({
        title: "Trip Completed",
        description: "Thank you for riding with ApexRide!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete ride",
        variant: "destructive",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="flex items-center justify-between p-4 border-b">
          <h1 className="text-2xl font-semibold">ApexRide</h1>
          <ThemeToggle />
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-8 text-center space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Welcome Rider</h2>
              <p className="text-muted-foreground">
                Sign up or log in to start booking rides
              </p>
            </div>

            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={() => setLocation("/rider/signup")}
                data-testid="button-signup"
              >
                Sign Up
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
              Want to drive instead?{" "}
              <button
                type="button"
                className="text-primary underline-offset-4 hover:underline"
                onClick={() => setLocation("/driver")}
                data-testid="link-driver"
              >
                Go to Driver App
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
        <h1 className="text-2xl font-semibold">ApexRide</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden md:block">
            {isConnected ? "Connected" : "Connecting..."}
          </span>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" data-testid="button-rider-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <div className="flex flex-col gap-4 mt-8">
                <Button 
                  variant="destructive" 
                  className="w-full gap-2" 
                  data-testid="button-sos-rider"
                  asChild
                >
                  <a href="tel:0214807700">
                    <Phone className="h-4 w-4" />
                    SOS: 021 480 7700
                  </a>
                </Button>
                
                <div className="border-t pt-4 space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Status: {isConnected ? "Connected" : "Connecting..."}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => {
                      localStorage.removeItem("auth");
                      setLocation("/");
                    }}
                    data-testid="button-logout-rider"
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
            pickupLocation={pickupCoords || undefined}
            dropoffLocation={dropoffCoords || undefined}
            driverLocation={rideStatus === "active" && driverLocation ? driverLocation : undefined}
            className="h-full"
          />
        </div>

        <div className="lg:w-[450px] bg-card border-l overflow-y-auto">
          <div className="p-6 space-y-6">
            {rideStatus === "booking" && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-4">Book a Ride</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Who is this ride for?</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant={bookingFor === "self" ? "default" : "outline"}
                          onClick={() => setBookingFor("self")}
                          className="w-full"
                          data-testid="button-booking-self"
                        >
                          For Me
                        </Button>
                        <Button
                          type="button"
                          variant={bookingFor === "other" ? "default" : "outline"}
                          onClick={() => setBookingFor("other")}
                          className="w-full"
                          data-testid="button-booking-other"
                        >
                          For Someone Else
                        </Button>
                      </div>
                    </div>

                    {bookingFor === "other" && (
                      <div className="space-y-3 p-4 bg-muted rounded-lg">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Recipient Name</label>
                          <Input
                            placeholder="Enter recipient's name"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            data-testid="input-recipient-name"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Recipient Phone</label>
                          <Input
                            placeholder="Enter recipient's phone number"
                            value={recipientPhone}
                            onChange={(e) => setRecipientPhone(e.target.value)}
                            data-testid="input-recipient-phone"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium mb-2 block">Service Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant={selectedServiceType === "standard" ? "default" : "outline"}
                          onClick={() => setSelectedServiceType("standard")}
                          className="w-full"
                          data-testid="button-service-standard"
                        >
                          Standard Ride
                        </Button>
                        <Button
                          type="button"
                          variant={selectedServiceType === "parcel" ? "default" : "outline"}
                          onClick={() => setSelectedServiceType("parcel")}
                          className="w-full"
                          data-testid="button-service-parcel"
                        >
                          Parcel Delivery
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <AddressAutocomplete
                        value={pickup}
                        onChange={(value) => {
                          setPickup(value);
                          setPickupCoords(null);
                        }}
                        onPlaceSelect={(place) => {
                          setPickup(place.address);
                          setPickupCoords({ lat: place.lat, lng: place.lng });
                        }}
                        placeholder="Pickup location"
                        testId="input-pickup"
                      />
                      {pickup && !pickupCoords && (
                        <p className="text-xs text-muted-foreground">
                          Select a location from the dropdown
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <AddressAutocomplete
                        value={dropoff}
                        onChange={(value) => {
                          setDropoff(value);
                          setDropoffCoords(null);
                        }}
                        onPlaceSelect={(place) => {
                          setDropoff(place.address);
                          setDropoffCoords({ lat: place.lat, lng: place.lng });
                        }}
                        placeholder="Dropoff location"
                        testId="input-dropoff"
                      />
                      {dropoff && !dropoffCoords && (
                        <p className="text-xs text-muted-foreground">
                          Select a location from the dropdown
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Select Ride Type</h3>
                  <div className="space-y-3">
                    <RideTypeCard
                      type="ApexEconomy"
                      price={calculateFare("ApexEconomy").baseFare.toString()}
                      eta="4 min away"
                      capacity="1-4 passengers"
                      imageUrl={sedanImg}
                      selected={selectedRideType === "ApexEconomy"}
                      onClick={() => setSelectedRideType("ApexEconomy")}
                    />
                    <RideTypeCard
                      type="ApexGo"
                      price={calculateFare("ApexGo").baseFare.toString()}
                      eta="2 min away"
                      capacity="1-4 passengers"
                      imageUrl={sedanImg}
                      selected={selectedRideType === "ApexGo"}
                      onClick={() => setSelectedRideType("ApexGo")}
                    />
                    <RideTypeCard
                      type="ApexComfort"
                      price={calculateFare("ApexComfort").baseFare.toString()}
                      eta="3 min away"
                      capacity="1-4 passengers"
                      imageUrl={sedanImg}
                      selected={selectedRideType === "ApexComfort"}
                      onClick={() => setSelectedRideType("ApexComfort")}
                    />
                    <RideTypeCard
                      type="ApexXL"
                      price={calculateFare("ApexXL").baseFare.toString()}
                      eta="5 min away"
                      capacity="1-6 passengers"
                      imageUrl={suvImg}
                      selected={selectedRideType === "ApexXL"}
                      onClick={() => setSelectedRideType("ApexXL")}
                    />
                    <RideTypeCard
                      type="ApexPremium"
                      price={calculateFare("ApexPremium").baseFare.toString()}
                      eta="4 min away"
                      capacity="1-4 passengers"
                      imageUrl={luxuryImg}
                      selected={selectedRideType === "ApexPremium"}
                      onClick={() => setSelectedRideType("ApexPremium")}
                    />
                  </div>
                </div>

                <PaymentMethodSelector
                  selectedMethod={selectedPaymentMethod}
                  onSelect={setSelectedPaymentMethod}
                />

                {isPeak && (
                  <Card className="p-3 bg-orange-500/10 border-orange-500/20">
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-orange-500" />
                      <div>
                        <p className="font-medium text-orange-700 dark:text-orange-400">Peak Period Active</p>
                        <p className="text-xs text-orange-600 dark:text-orange-400/80">
                          25% surcharge applies (Mon-Fri, 7-9am & 5-7pm)
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Base Fare</span>
                    <span className="font-medium">R{currentFare.baseFare}</span>
                  </div>
                  {currentFare.peakSurcharge > 0 && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Peak Surcharge (25%)</span>
                      <span className="font-medium text-orange-600">+R{currentFare.peakSurcharge.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-lg font-bold pt-2 border-t">
                    <span>Total Fare</span>
                    <span data-testid="text-total-fare">R{currentFare.totalFare.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleRequestRide}
                  disabled={!pickup || !dropoff || !pickupCoords || !dropoffCoords || isCreatingRide}
                  data-testid="button-request-ride"
                >
                  {isCreatingRide ? "Requesting..." : `Request ${selectedRideType}`}
                </Button>
              </>
            )}

            {rideStatus === "waiting" && (
              <>
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Finding Driver...</h2>
                    <p className="text-sm text-muted-foreground">
                      We'll notify you when a driver accepts
                    </p>
                  </div>

                  <LiveMap
                    pickupLocation={pickupCoords || undefined}
                    dropoffLocation={dropoffCoords || undefined}
                    className="h-[300px] rounded-lg"
                  />

                  <Card className="p-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pickup</span>
                        <span className="font-medium text-right max-w-[200px] truncate">{pickup}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Dropoff</span>
                        <span className="font-medium text-right max-w-[200px] truncate">{dropoff}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Base Fare</span>
                        <span className="font-medium">R{currentRide?.baseFare}</span>
                      </div>
                      {currentRide?.peakSurcharge && parseFloat(currentRide.peakSurcharge) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Peak Surcharge</span>
                          <span className="font-medium text-orange-600">+R{parseFloat(currentRide.peakSurcharge).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold pt-1 border-t">
                        <span>Total Fare</span>
                        <span>R{currentRide?.fare}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </>
            )}

            {rideStatus === "active" && assignedDriver && assignedDriverUser && (
              <>
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Your Ride</h2>
                    <Card className="p-4">
                      <div className="flex items-center gap-2 text-lg font-semibold mb-2">
                        <Clock className="h-5 w-5 text-primary" />
                        <span data-testid="text-eta">Arriving in 3 minutes</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Driver is on the way to your pickup location
                      </p>
                    </Card>
                  </div>

                  <LiveMap
                    pickupLocation={pickupCoords || undefined}
                    dropoffLocation={dropoffCoords || undefined}
                    driverLocation={driverLocation || undefined}
                    className="h-[350px] rounded-lg"
                  />
                </div>

                <DriverCard
                  name={assignedDriverUser.name}
                  rating={assignedDriver.rating || "5.0"}
                  vehicleMake={assignedDriver.vehicleMake}
                  vehicleModel={assignedDriver.vehicleModel}
                  licensePlate={assignedDriver.licensePlate}
                  onCall={() => console.log("Call driver")}
                  onMessage={() => console.log("Message driver")}
                />

                {safetyPin && (
                  <Card className="p-4 bg-green-500/10 border-green-500/20">
                    <div className="text-center space-y-2">
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        Safety PIN - Share with Driver
                      </p>
                      <p className="text-3xl font-bold tracking-wider" data-testid="text-safety-pin">
                        {safetyPin}
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-400/80">
                        The driver will ask for this PIN to verify your identity
                      </p>
                    </div>
                  </Card>
                )}

                {parcelPin && (
                  <Card className="p-4 bg-blue-500/10 border-blue-500/20">
                    <div className="text-center space-y-2">
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                        Parcel Delivery PIN
                      </p>
                      <p className="text-3xl font-bold tracking-wider" data-testid="text-parcel-pin">
                        {parcelPin}
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400/80">
                        Give this PIN to the driver after receiving your parcel
                      </p>
                    </div>
                  </Card>
                )}

                <div>
                  <h3 className="font-semibold mb-3">Trip Progress</h3>
                  <RideStatusTimeline currentStatus={(currentRide?.status === "cancelled" ? "requested" : currentRide?.status) as "requested" | "accepted" | "pickup" | "enroute" | "completed" || "accepted"} />
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleCompleteRide}
                  data-testid="button-complete-ride"
                >
                  Simulate Complete Ride
                </Button>
              </>
            )}

            {rideStatus === "completed" && currentRide && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-4">Trip Completed!</h2>
                  <Card className="p-6">
                    <div className="text-center space-y-4">
                      <div className="text-4xl">🎉</div>
                      <div>
                        <p className="text-2xl font-semibold">R{currentRide.fare}</p>
                        <p className="text-sm text-muted-foreground">Total Fare</p>
                      </div>
                      <div className="pt-4 border-t space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Base Fare</span>
                          <span className="font-medium">R{currentRide.baseFare}</span>
                        </div>
                        {currentRide.peakSurcharge && parseFloat(currentRide.peakSurcharge) > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Peak Surcharge (25%)</span>
                            <span className="font-medium text-orange-600">+R{parseFloat(currentRide.peakSurcharge).toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Distance</span>
                          <span className="font-medium">{currentRide.distance} km</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Duration</span>
                          <span className="font-medium">18 minutes</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Payment Method</span>
                          <span className="font-medium capitalize">{currentRide.paymentMethod}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                <Button
                  className="w-full"
                  onClick={() => {
                    setRideStatus("booking");
                    setPickup("");
                    setDropoff("");
                    setCurrentRide(null);
                    setAssignedDriver(null);
                    setAssignedDriverUser(null);
                  }}
                  data-testid="button-book-another"
                >
                  Book Another Ride
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
