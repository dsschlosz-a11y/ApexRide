import { MapPin } from "lucide-react";

interface MapPlaceholderProps {
  pickupLocation?: { lat: number; lng: number };
  dropoffLocation?: { lat: number; lng: number };
  driverLocation?: { lat: number; lng: number };
  className?: string;
}

export function MapPlaceholder({
  pickupLocation,
  dropoffLocation,
  driverLocation,
  className = "",
}: MapPlaceholderProps) {
  return (
    <div
      className={`relative bg-muted overflow-hidden ${className}`}
      data-testid="map-placeholder"
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center space-y-4">
          <MapPin className="h-16 w-16 mx-auto text-primary" />
          <div className="space-y-2">
            <p className="text-lg font-semibold text-foreground">
              Cape Town, South Africa
            </p>
            <div className="text-sm text-muted-foreground space-y-1">
              {pickupLocation && (
                <div>Pickup: {pickupLocation.lat.toFixed(4)}, {pickupLocation.lng.toFixed(4)}</div>
              )}
              {dropoffLocation && (
                <div>Dropoff: {dropoffLocation.lat.toFixed(4)}, {dropoffLocation.lng.toFixed(4)}</div>
              )}
              {driverLocation && (
                <div>Driver: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
