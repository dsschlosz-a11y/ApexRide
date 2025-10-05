import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";

interface RideTypeCardProps {
  type: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium";
  price: string;
  eta: string;
  capacity: string;
  imageUrl: string;
  selected?: boolean;
  onClick?: () => void;
}

export function RideTypeCard({
  type,
  price,
  eta,
  capacity,
  imageUrl,
  selected = false,
  onClick,
}: RideTypeCardProps) {
  return (
    <Card
      className={`p-4 cursor-pointer hover-elevate active-elevate-2 transition-all ${
        selected ? "ring-2 ring-primary" : ""
      }`}
      onClick={onClick}
      data-testid={`card-ride-${type.toLowerCase()}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{type}</h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
            <Users className="h-4 w-4" />
            <span>{capacity}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{eta}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <img
            src={imageUrl}
            alt={type}
            className="h-12 w-16 object-contain"
          />
          <p className="text-lg font-semibold">R{price}</p>
        </div>
      </div>
    </Card>
  );
}
