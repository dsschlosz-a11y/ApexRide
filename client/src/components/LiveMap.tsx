import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";
import { MapPin, Navigation, Car } from "lucide-react";
import { useEffect } from "react";

interface LiveMapProps {
  pickupLocation?: { lat: number; lng: number };
  dropoffLocation?: { lat: number; lng: number };
  driverLocation?: { lat: number; lng: number };
  className?: string;
}

function MapContent({ pickupLocation, dropoffLocation, driverLocation }: Omit<LiveMapProps, "className">) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;

    if (pickupLocation) {
      bounds.extend(pickupLocation);
      hasPoints = true;
    }
    if (dropoffLocation) {
      bounds.extend(dropoffLocation);
      hasPoints = true;
    }
    if (driverLocation) {
      bounds.extend(driverLocation);
      hasPoints = true;
    }

    if (hasPoints) {
      map.fitBounds(bounds, { top: 80, bottom: 80, left: 80, right: 80 });
    }
  }, [map, pickupLocation, dropoffLocation, driverLocation]);

  return (
    <>
      {pickupLocation && (
        <Marker
          position={pickupLocation}
          title="Pickup Location"
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#22c55e",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          }}
        />
      )}
      {dropoffLocation && (
        <Marker
          position={dropoffLocation}
          title="Dropoff Location"
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#ef4444",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          }}
        />
      )}
      {driverLocation && (
        <Marker
          position={driverLocation}
          title="Driver Location"
          icon={{
            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 6,
            fillColor: "#3b82f6",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            rotation: 45,
          }}
        />
      )}
    </>
  );
}

export function LiveMap({
  pickupLocation,
  dropoffLocation,
  driverLocation,
  className = "",
}: LiveMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

  if (!apiKey) {
    return (
      <div
        className={`relative bg-muted overflow-hidden ${className}`}
        data-testid="map-no-api-key"
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-4 p-6">
            <MapPin className="h-16 w-16 mx-auto text-primary" />
            <div className="space-y-2">
              <p className="text-lg font-semibold text-foreground">
                Live Map View
              </p>
              <p className="text-sm text-muted-foreground max-w-md">
                Google Maps API key not configured. Add VITE_GOOGLE_MAPS_API_KEY to your .env file and restart the server.
              </p>
              <p className="text-xs text-muted-foreground max-w-md">
                See README.md for setup instructions
              </p>
              <div className="text-sm text-muted-foreground space-y-1 pt-4">
                {pickupLocation && (
                  <div className="flex items-center gap-2 justify-center">
                    <MapPin className="h-4 w-4 text-green-500" />
                    <span>Pickup: {pickupLocation.lat.toFixed(4)}, {pickupLocation.lng.toFixed(4)}</span>
                  </div>
                )}
                {dropoffLocation && (
                  <div className="flex items-center gap-2 justify-center">
                    <Navigation className="h-4 w-4 text-red-500" />
                    <span>Dropoff: {dropoffLocation.lat.toFixed(4)}, {dropoffLocation.lng.toFixed(4)}</span>
                  </div>
                )}
                {driverLocation && (
                  <div className="flex items-center gap-2 justify-center">
                    <Car className="h-4 w-4 text-blue-500" />
                    <span>Driver: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const defaultCenter = pickupLocation || dropoffLocation || driverLocation || { lat: -33.9249, lng: 18.4241 };

  return (
    <div className={className} data-testid="live-map">
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={defaultCenter}
          defaultZoom={13}
          mapId="apexride-map"
          disableDefaultUI={false}
          gestureHandling="greedy"
        >
          <MapContent
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            driverLocation={driverLocation}
          />
        </Map>
      </APIProvider>
    </div>
  );
}
