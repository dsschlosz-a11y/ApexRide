import { AdminStatCard } from "../AdminStatCard";
import { Car } from "lucide-react";

export default function AdminStatCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <AdminStatCard
        title="Active Rides"
        value="42"
        icon={Car}
        trend={{ value: "12%", positive: true }}
      />
    </div>
  );
}
