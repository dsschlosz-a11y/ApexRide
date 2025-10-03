import { useState } from "react";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { RideTypeCard } from "@/components/RideTypeCard";
import { DriverCard } from "@/components/DriverCard";
import { RideStatusTimeline } from "@/components/RideStatusTimeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, Clock } from "lucide-react";
import sedanImg from "@assets/generated_images/Sedan_car_illustration_8cba038c.png";
import suvImg from "@assets/generated_images/SUV_car_illustration_c791132b.png";
import luxuryImg from "@assets/generated_images/Luxury_car_illustration_7dc10314.png";
import { ThemeToggle } from "@/components/ThemeToggle";

type RideStatus = "booking" | "active" | "completed";

export default function RiderPage() {
  const [rideStatus, setRideStatus] = useState<RideStatus>("booking");
  const [selectedRideType, setSelectedRideType] = useState("ApexGo");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");

  const handleRequestRide = () => {
    console.log("Request ride:", { pickup, dropoff, selectedRideType });
    setRideStatus("active");
  };

  const handleCompleteRide = () => {
    console.log("Complete ride");
    setRideStatus("completed");
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-semibold">ApexRide</h1>
        <ThemeToggle />
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 relative">
          <MapPlaceholder
            pickupLocation={pickup ? { lat: -33.9249, lng: 18.4241 } : undefined}
            dropoffLocation={dropoff ? { lat: -33.9356, lng: 18.8602 } : undefined}
            driverLocation={rideStatus === "active" ? { lat: -33.9300, lng: 18.5000 } : undefined}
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
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-primary" />
                      <Input
                        placeholder="Pickup location"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        className="pl-10"
                        data-testid="input-pickup"
                      />
                    </div>
                    <div className="relative">
                      <Navigation className="absolute left-3 top-3 h-5 w-5 text-destructive" />
                      <Input
                        placeholder="Dropoff location"
                        value={dropoff}
                        onChange={(e) => setDropoff(e.target.value)}
                        className="pl-10"
                        data-testid="input-dropoff"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Select Ride Type</h3>
                  <div className="space-y-3">
                    <RideTypeCard
                      type="ApexGo"
                      price="45"
                      eta="2 min away"
                      capacity="1-4 passengers"
                      imageUrl={sedanImg}
                      selected={selectedRideType === "ApexGo"}
                      onClick={() => setSelectedRideType("ApexGo")}
                    />
                    <RideTypeCard
                      type="ApexXL"
                      price="65"
                      eta="5 min away"
                      capacity="1-6 passengers"
                      imageUrl={suvImg}
                      selected={selectedRideType === "ApexXL"}
                      onClick={() => setSelectedRideType("ApexXL")}
                    />
                    <RideTypeCard
                      type="ApexComfort"
                      price="85"
                      eta="3 min away"
                      capacity="1-4 passengers"
                      imageUrl={luxuryImg}
                      selected={selectedRideType === "ApexComfort"}
                      onClick={() => setSelectedRideType("ApexComfort")}
                    />
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleRequestRide}
                  disabled={!pickup || !dropoff}
                  data-testid="button-request-ride"
                >
                  Request {selectedRideType}
                </Button>
              </>
            )}

            {rideStatus === "active" && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-4">Your Ride</h2>
                  <Card className="p-4 mb-4">
                    <div className="flex items-center gap-2 text-lg font-semibold mb-2">
                      <Clock className="h-5 w-5 text-primary" />
                      <span data-testid="text-eta">Arriving in 3 minutes</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Driver is on the way to your pickup location
                    </p>
                  </Card>
                </div>

                <DriverCard
                  name="Thabo Mbeki"
                  rating="4.9"
                  vehicleMake="Toyota"
                  vehicleModel="Corolla"
                  licensePlate="CA 123-456"
                  onCall={() => console.log("Call driver")}
                  onMessage={() => console.log("Message driver")}
                />

                <div>
                  <h3 className="font-semibold mb-3">Trip Progress</h3>
                  <RideStatusTimeline currentStatus="enroute" />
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

            {rideStatus === "completed" && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-4">Trip Completed!</h2>
                  <Card className="p-6">
                    <div className="text-center space-y-4">
                      <div className="text-4xl">🎉</div>
                      <div>
                        <p className="text-2xl font-semibold">R45.00</p>
                        <p className="text-sm text-muted-foreground">Total Fare</p>
                      </div>
                      <div className="pt-4 border-t space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Distance</span>
                          <span className="font-medium">12.5 km</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Duration</span>
                          <span className="font-medium">18 minutes</span>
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
