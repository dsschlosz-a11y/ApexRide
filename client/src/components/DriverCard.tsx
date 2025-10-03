import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Phone, MessageCircle, Star } from "lucide-react";

interface DriverCardProps {
  name: string;
  rating: string;
  vehicleMake: string;
  vehicleModel: string;
  licensePlate: string;
  photoUrl?: string;
  onCall?: () => void;
  onMessage?: () => void;
}

export function DriverCard({
  name,
  rating,
  vehicleMake,
  vehicleModel,
  licensePlate,
  photoUrl,
  onCall,
  onMessage,
}: DriverCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="p-6" data-testid="card-driver">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={photoUrl} alt={name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-lg" data-testid="text-driver-name">
              {name}
            </h3>
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{rating}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {vehicleMake} {vehicleModel}
            </p>
            <p className="text-sm font-medium mt-1" data-testid="text-license-plate">
              {licensePlate}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            size="icon"
            variant="outline"
            onClick={onCall}
            data-testid="button-call-driver"
          >
            <Phone className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={onMessage}
            data-testid="button-message-driver"
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
