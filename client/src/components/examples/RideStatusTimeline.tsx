import { RideStatusTimeline } from "../RideStatusTimeline";

export default function RideStatusTimelineExample() {
  return (
    <div className="p-6 max-w-md bg-card rounded-lg">
      <RideStatusTimeline currentStatus="enroute" />
    </div>
  );
}
