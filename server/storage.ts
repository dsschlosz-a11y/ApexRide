import { type User, type InsertUser, type Driver, type InsertDriver, type Ride, type InsertRide } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Driver methods
  getDriver(id: string): Promise<Driver | undefined>;
  getDriverByUserId(userId: string): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriver(id: string, updates: Partial<Driver>): Promise<Driver | undefined>;
  getAllDrivers(): Promise<Driver[]>;
  getOnlineDrivers(): Promise<Driver[]>;

  // Ride methods
  getRide(id: string): Promise<Ride | undefined>;
  createRide(ride: InsertRide, vehicleType: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium"): Promise<Ride>;
  updateRide(id: string, updates: Partial<Ride>): Promise<Ride | undefined>;
  getRidesByRider(riderId: string): Promise<Ride[]>;
  getRidesByDriver(driverId: string): Promise<Ride[]>;
  getActiveRides(): Promise<Ride[]>;
  getAllRides(): Promise<Ride[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private drivers: Map<string, Driver>;
  private rides: Map<string, Ride>;

  constructor() {
    this.users = new Map();
    this.drivers = new Map();
    this.rides = new Map();
    
    this.initializeDefaultAdmin();
  }

  private async initializeDefaultAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@apexride.co.za";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const existingAdmin = await this.getUserByEmail(adminEmail);
    
    if (!existingAdmin) {
      const adminId = randomUUID();
      const adminUser: User = {
        id: adminId,
        name: "ApexRide Admin",
        username: "admin",
        email: adminEmail,
        password: adminPassword,
        phone: "+27123456789",
        role: "admin",
        createdAt: new Date()
      };
      this.users.set(adminId, adminUser);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id,
      name: insertUser.name,
      username: insertUser.username,
      password: insertUser.password,
      role: insertUser.role || "rider",
      email: insertUser.email,
      phone: insertUser.phone,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Driver methods
  async getDriver(id: string): Promise<Driver | undefined> {
    return this.drivers.get(id);
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    return Array.from(this.drivers.values()).find(
      (driver) => driver.userId === userId,
    );
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const id = randomUUID();
    const driver: Driver = {
      id,
      userId: insertDriver.userId,
      vehicleType: insertDriver.vehicleType,
      vehicleMake: insertDriver.vehicleMake,
      vehicleModel: insertDriver.vehicleModel,
      vehicleYear: insertDriver.vehicleYear,
      licensePlate: insertDriver.licensePlate,
      driversLicense: insertDriver.driversLicense,
      vehicleRegistration: insertDriver.vehicleRegistration,
      vehicleInsurance: insertDriver.vehicleInsurance,
      operatingPermit: insertDriver.operatingPermit,
      dekraRoadworthy: insertDriver.dekraRoadworthy,
      status: insertDriver.status || "pending",
      isOnline: insertDriver.isOnline || false,
      rating: "5.0",
      totalTrips: "0",
    };
    this.drivers.set(id, driver);
    return driver;
  }

  async updateDriver(id: string, updates: Partial<Driver>): Promise<Driver | undefined> {
    const driver = this.drivers.get(id);
    if (!driver) return undefined;
    
    const updated = { ...driver, ...updates };
    this.drivers.set(id, updated);
    return updated;
  }

  async getAllDrivers(): Promise<Driver[]> {
    return Array.from(this.drivers.values());
  }

  async getOnlineDrivers(): Promise<Driver[]> {
    return Array.from(this.drivers.values()).filter(
      (driver) => driver.isOnline && driver.status === "active"
    );
  }

  // Ride methods
  async getRide(id: string): Promise<Ride | undefined> {
    return this.rides.get(id);
  }

  async createRide(insertRide: InsertRide, vehicleType: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium"): Promise<Ride> {
    const id = randomUUID();
    
    // Import pricing utilities
    const { calculateFare } = await import("../shared/pricing.js");
    const fareCalc = calculateFare(vehicleType);
    
    const ride: Ride = {
      id,
      riderId: insertRide.riderId,
      driverId: null,
      pickupLocation: insertRide.pickupLocation,
      pickupLat: insertRide.pickupLat,
      pickupLng: insertRide.pickupLng,
      dropoffLocation: insertRide.dropoffLocation,
      dropoffLat: insertRide.dropoffLat,
      dropoffLng: insertRide.dropoffLng,
      vehicleType: insertRide.vehicleType,
      status: insertRide.status || "requested",
      baseFare: fareCalc.baseFare.toString(),
      peakSurcharge: fareCalc.peakSurcharge.toString(),
      fare: fareCalc.totalFare.toString(),
      driverEarnings: fareCalc.driverEarnings.toString(),
      platformFee: fareCalc.platformFee.toString(),
      distance: insertRide.distance,
      paymentMethod: insertRide.paymentMethod || "cash",
      createdAt: new Date(),
      completedAt: null,
    };
    this.rides.set(id, ride);
    return ride;
  }

  async updateRide(id: string, updates: Partial<Ride>): Promise<Ride | undefined> {
    const ride = this.rides.get(id);
    if (!ride) return undefined;
    
    const updated = { ...ride, ...updates };
    this.rides.set(id, updated);
    return updated;
  }

  async getRidesByRider(riderId: string): Promise<Ride[]> {
    return Array.from(this.rides.values()).filter(
      (ride) => ride.riderId === riderId
    );
  }

  async getRidesByDriver(driverId: string): Promise<Ride[]> {
    return Array.from(this.rides.values()).filter(
      (ride) => ride.driverId === driverId
    );
  }

  async getActiveRides(): Promise<Ride[]> {
    return Array.from(this.rides.values()).filter(
      (ride) => ride.status !== "completed" && ride.status !== "cancelled"
    );
  }

  async getAllRides(): Promise<Ride[]> {
    return Array.from(this.rides.values());
  }
}

export const storage = new MemStorage();
