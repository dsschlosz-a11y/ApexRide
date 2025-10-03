import { MapPlaceholder } from "../MapPlaceholder";

export default function MapPlaceholderExample() {
  return (
    <MapPlaceholder
      pickupLocation={{ lat: -33.9249, lng: 18.4241 }}
      dropoffLocation={{ lat: -33.9356, lng: 18.8602 }}
      className="h-96 w-full rounded-lg"
    />
  );
}
