import type { User, Driver, Ride } from "@shared/schema";

export async function createRide(data: {
  riderId: string;
  pickupLocation: string;
  pickupLat: string;
  pickupLng: string;
  dropoffLocation: string;
  dropoffLat: string;
  dropoffLng: string;
  vehicleType: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium";
  distance: string;
  paymentMethod: "cash" | "card";
  serviceType?: "standard" | "parcel";
  recipientName?: string;
  recipientPhone?: string;
}): Promise<Ride> {
  const response = await fetch("/api/rides", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create ride");
  }

  return response.json();
}

export async function updateRide(id: string, updates: Partial<Ride>): Promise<Ride> {
  const response = await fetch(`/api/rides/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error("Failed to update ride");
  }

  return response.json();
}

export async function acceptRide(rideId: string, driverId: string): Promise<Ride> {
  const response = await fetch(`/api/rides/${rideId}/accept`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ driverId }),
  });

  if (!response.ok) {
    throw new Error("Failed to accept ride");
  }

  return response.json();
}

export async function verifySafetyPin(rideId: string, pin: string): Promise<{ success: boolean; ride?: Ride }> {
  const response = await fetch(`/api/rides/${rideId}/verify-safety-pin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });

  if (!response.ok) {
    const error = await response.json();
    return { success: false };
  }

  return response.json();
}

export async function verifyParcelPin(rideId: string, pin: string): Promise<{ success: boolean; ride?: Ride }> {
  const response = await fetch(`/api/rides/${rideId}/verify-parcel-pin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });

  if (!response.ok) {
    const error = await response.json();
    return { success: false };
  }

  return response.json();
}

export async function updateDriverStatus(driverId: string, isOnline: boolean): Promise<Driver> {
  const response = await fetch(`/api/drivers/${driverId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isOnline }),
  });

  if (!response.ok) {
    throw new Error("Failed to update driver status");
  }

  return response.json();
}

export async function getDrivers(): Promise<Driver[]> {
  const response = await fetch("/api/drivers");

  if (!response.ok) {
    throw new Error("Failed to fetch drivers");
  }

  return response.json();
}

export async function getRides(): Promise<Ride[]> {
  const response = await fetch("/api/rides");

  if (!response.ok) {
    throw new Error("Failed to fetch rides");
  }

  return response.json();
}

export async function getActiveRides(): Promise<Ride[]> {
  const response = await fetch("/api/rides/active");

  if (!response.ok) {
    throw new Error("Failed to fetch active rides");
  }

  return response.json();
}

export async function getStats() {
  const response = await fetch("/api/stats");

  if (!response.ok) {
    throw new Error("Failed to fetch stats");
  }

  return response.json();
}

export async function getDriverRides(driverId: string): Promise<Ride[]> {
  const response = await fetch(`/api/rides/driver/${driverId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch driver rides");
  }

  return response.json();
}

export async function updateDriverBanking(driverId: string, bankingDetails: {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  accountType: string;
  branchCode: string;
}): Promise<Driver> {
  const response = await fetch(`/api/drivers/${driverId}/banking`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bankingDetails),
  });

  if (!response.ok) {
    throw new Error("Failed to update banking details");
  }

  return response.json();
}
