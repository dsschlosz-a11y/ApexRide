import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CheckCircle, XCircle, Eye } from "lucide-react";

interface Driver {
  id: string;
  name: string;
  email: string;
  vehicle: string;
  licensePlate: string;
  status: "pending" | "active" | "suspended";
  totalTrips: string;
  rating: string;
}

interface DriverManagementTableProps {
  drivers: Driver[];
  onApprove?: (driverId: string) => void;
  onSuspend?: (driverId: string) => void;
  onView?: (driverId: string) => void;
}

export function DriverManagementTable({
  drivers,
  onApprove,
  onSuspend,
  onView,
}: DriverManagementTableProps) {
  return (
    <div className="border rounded-lg" data-testid="driver-management-table">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Driver</TableHead>
            <TableHead>Vehicle</TableHead>
            <TableHead>License Plate</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Trips</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drivers.map((driver) => {
            const initials = driver.name
              .split(" ")
              .map((n) => n[0])
              .join("");

            return (
              <TableRow key={driver.id} data-testid={`driver-row-${driver.id}`}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{driver.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {driver.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{driver.vehicle}</TableCell>
                <TableCell>{driver.licensePlate}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      driver.status === "active"
                        ? "default"
                        : driver.status === "pending"
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {driver.status}
                  </Badge>
                </TableCell>
                <TableCell>{driver.totalTrips}</TableCell>
                <TableCell>{driver.rating}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onView?.(driver.id)}
                      data-testid={`button-view-${driver.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {driver.status === "pending" && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onApprove?.(driver.id)}
                        data-testid={`button-approve-${driver.id}`}
                      >
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </Button>
                    )}
                    {driver.status === "active" && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onSuspend?.(driver.id)}
                        data-testid={`button-suspend-${driver.id}`}
                      >
                        <XCircle className="h-4 w-4 text-red-600" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
