import { Card } from "@/components/ui/card";
import { MapPin, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RideHistoryCardProps {
  id: string;
  date: string;
  pickupLocation: string;
  dropoffLocation: string;
  fare: string;
  status: "completed" | "cancelled";
  vehicleType: string;
  onClick?: () => void;
}

export function RideHistoryCard({
  id,
  date,
  pickupLocation,
  dropoffLocation,
  fare,
  status,
  vehicleType,
  onClick,
}: RideHistoryCardProps) {
  return (
    <Card
      className="p-4 hover-elevate cursor-pointer"
      onClick={onClick}
      data-testid={`card-ride-history-${id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{date}</span>
            <Badge variant="secondary" className="ml-2">
              {vehicleType}
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-primary" />
              <p className="text-sm font-medium">{pickupLocation}</p>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-destructive" />
              <p className="text-sm font-medium">{dropoffLocation}</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold" data-testid={`text-fare-${id}`}>
            R{fare}
          </p>
          <Badge
            variant={status === "completed" ? "default" : "secondary"}
            className="mt-2"
          >
            {status}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
