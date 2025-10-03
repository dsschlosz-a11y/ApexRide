import { DriverManagementTable } from "../DriverManagementTable";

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
];

export default function DriverManagementTableExample() {
  return (
    <div className="p-6">
      <DriverManagementTable
        drivers={mockDrivers}
        onApprove={(id) => console.log("Approve driver:", id)}
        onSuspend={(id) => console.log("Suspend driver:", id)}
        onView={(id) => console.log("View driver:", id)}
      />
    </div>
  );
}
