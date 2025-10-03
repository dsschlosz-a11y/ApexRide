import { Check } from "lucide-react";

interface RideStatusTimelineProps {
  currentStatus: "requested" | "accepted" | "pickup" | "enroute" | "completed";
}

const stages = [
  { id: "requested", label: "Ride Requested" },
  { id: "accepted", label: "Driver Accepted" },
  { id: "pickup", label: "Arriving at Pickup" },
  { id: "enroute", label: "En Route" },
  { id: "completed", label: "Completed" },
];

export function RideStatusTimeline({ currentStatus }: RideStatusTimelineProps) {
  const currentIndex = stages.findIndex((s) => s.id === currentStatus);

  return (
    <div className="py-6" data-testid="ride-status-timeline">
      <div className="relative">
        {stages.map((stage, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={stage.id} className="flex items-start gap-4 mb-8 last:mb-0">
              <div className="relative flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                  data-testid={`status-${stage.id}`}
                >
                  {isCompleted && <Check className="h-5 w-5" />}
                </div>
                {index < stages.length - 1 && (
                  <div
                    className={`w-0.5 h-12 mt-2 transition-colors ${
                      index < currentIndex ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
              <div className="flex-1 pt-2">
                <p
                  className={`font-medium ${
                    isCurrent ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {stage.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
