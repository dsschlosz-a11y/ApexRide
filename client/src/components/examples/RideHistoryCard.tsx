import { RideHistoryCard } from "../RideHistoryCard";

export default function RideHistoryCardExample() {
  return (
    <div className="p-4 space-y-4 max-w-2xl">
      <RideHistoryCard
        id="1"
        date="Oct 1, 2025 - 3:45 PM"
        pickupLocation="V&A Waterfront, Cape Town"
        dropoffLocation="Stellenbosch Central"
        fare="185.50"
        status="completed"
        vehicleType="ApexGo"
        onClick={() => console.log("View ride details")}
      />
    </div>
  );
}
