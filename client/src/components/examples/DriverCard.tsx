import { DriverCard } from "../DriverCard";

export default function DriverCardExample() {
  return (
    <div className="p-4 max-w-md">
      <DriverCard
        name="Thabo Mbeki"
        rating="4.9"
        vehicleMake="Toyota"
        vehicleModel="Corolla"
        licensePlate="CA 123-456"
        onCall={() => console.log("Call driver")}
        onMessage={() => console.log("Message driver")}
      />
    </div>
  );
}
