import { 
  type User, type InsertUser, 
  type Driver, type InsertDriver, 
  type Ride, type InsertRide,
  type PaymentCard, type InsertPaymentCard,
  type PaymentTransaction, type InsertPaymentTransaction,
  users,
  drivers,
  rides,
  paymentCards,
  paymentTransactions
} from "@shared/schema";
import { randomUUID, randomInt, createHash } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, or } from "drizzle-orm";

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

  // PIN methods
  generateSafetyPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined>;
  generateParcelPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined>;
  verifySafetyPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }>;
  verifyParcelPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }>;

  // Payment Card methods
  getPaymentCard(id: string): Promise<PaymentCard | undefined>;
  getPaymentCardsByUser(userId: string): Promise<PaymentCard[]>;
  createPaymentCard(card: InsertPaymentCard): Promise<PaymentCard>;
  deletePaymentCard(id: string): Promise<boolean>;
  setDefaultCard(userId: string, cardId: string): Promise<boolean>;

  // Payment Transaction methods
  getPaymentTransaction(id: string): Promise<PaymentTransaction | undefined>;
  createPaymentTransaction(transaction: InsertPaymentTransaction): Promise<PaymentTransaction>;
  updatePaymentTransaction(id: string, updates: Partial<PaymentTransaction>): Promise<PaymentTransaction | undefined>;
  getTransactionsByUser(userId: string): Promise<PaymentTransaction[]>;
  getTransactionByRide(rideId: string): Promise<PaymentTransaction | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private drivers: Map<string, Driver>;
  private rides: Map<string, Ride>;
  private paymentCards: Map<string, PaymentCard>;
  private paymentTransactions: Map<string, PaymentTransaction>;

  constructor() {
    this.users = new Map();
    this.drivers = new Map();
    this.rides = new Map();
    this.paymentCards = new Map();
    this.paymentTransactions = new Map();
    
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
      bankName: insertDriver.bankName || null,
      accountHolderName: insertDriver.accountHolderName || null,
      accountNumber: insertDriver.accountNumber || null,
      accountType: insertDriver.accountType || null,
      branchCode: insertDriver.branchCode || null,
      status: insertDriver.status || "pending",
      isOnline: insertDriver.isOnline || false,
      currentLat: insertDriver.currentLat || null,
      currentLng: insertDriver.currentLng || null,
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
      serviceType: insertRide.serviceType || "standard",
      recipientName: insertRide.recipientName || null,
      recipientPhone: insertRide.recipientPhone || null,
      safetyPin: null,
      parcelPin: null,
      pinStatus: "pending",
      baseFare: fareCalc.baseFare.toString(),
      peakSurcharge: fareCalc.peakSurcharge.toString(),
      fare: fareCalc.totalFare.toString(),
      driverEarnings: fareCalc.driverEarnings.toString(),
      platformFee: fareCalc.platformFee.toString(),
      distance: insertRide.distance,
      paymentMethod: insertRide.paymentMethod || "cash",
      paymentCardId: insertRide.paymentCardId || null,
      paymentStatus: "pending",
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

  // PIN helper methods
  private generateRandomPin(): string {
    return randomInt(1000, 9999).toString();
  }

  private hashPin(pin: string): string {
    return createHash('sha256').update(pin).digest('hex');
  }

  async generateSafetyPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined> {
    const ride = await this.getRide(rideId);
    if (!ride) return undefined;

    const plainPin = this.generateRandomPin();
    const hashedPin = this.hashPin(plainPin);

    const updated = await this.updateRide(rideId, { 
      safetyPin: hashedPin,
      pinStatus: "pending"
    });

    if (!updated) return undefined;
    return { plainPin, ride: updated };
  }

  async generateParcelPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined> {
    const ride = await this.getRide(rideId);
    if (!ride) return undefined;

    const plainPin = this.generateRandomPin();
    const hashedPin = this.hashPin(plainPin);

    const updated = await this.updateRide(rideId, { 
      parcelPin: hashedPin
    });

    if (!updated) return undefined;
    return { plainPin, ride: updated };
  }

  async verifySafetyPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }> {
    const ride = await this.getRide(rideId);
    if (!ride || !ride.safetyPin) {
      return { success: false };
    }

    const hashedInput = this.hashPin(plainPin);
    const isValid = hashedInput === ride.safetyPin;

    if (isValid) {
      const updated = await this.updateRide(rideId, { 
        pinStatus: "verified"
      });
      return { success: true, ride: updated };
    }

    return { success: false };
  }

  async verifyParcelPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }> {
    const ride = await this.getRide(rideId);
    if (!ride || !ride.parcelPin) {
      return { success: false };
    }

    const hashedInput = this.hashPin(plainPin);
    const isValid = hashedInput === ride.parcelPin;

    if (isValid) {
      const updated = await this.updateRide(rideId, { 
        pinStatus: "parcel_verified",
        status: "completed",
        completedAt: new Date()
      });
      return { success: true, ride: updated };
    }

    return { success: false };
  }

  // Payment Card methods
  async getPaymentCard(id: string): Promise<PaymentCard | undefined> {
    return this.paymentCards.get(id);
  }

  async getPaymentCardsByUser(userId: string): Promise<PaymentCard[]> {
    return Array.from(this.paymentCards.values()).filter(
      (card) => card.userId === userId
    );
  }

  async createPaymentCard(insertCard: InsertPaymentCard): Promise<PaymentCard> {
    const id = randomUUID();
    const card: PaymentCard = {
      id,
      userId: insertCard.userId,
      peachPaymentKey: insertCard.peachPaymentKey,
      cardholderName: insertCard.cardholderName,
      cardBrand: insertCard.cardBrand,
      last4Digits: insertCard.last4Digits,
      expiryMonth: insertCard.expiryMonth,
      expiryYear: insertCard.expiryYear,
      isDefault: insertCard.isDefault || false,
      createdAt: new Date(),
    };
    this.paymentCards.set(id, card);
    return card;
  }

  async deletePaymentCard(id: string): Promise<boolean> {
    return this.paymentCards.delete(id);
  }

  async setDefaultCard(userId: string, cardId: string): Promise<boolean> {
    const cards = await this.getPaymentCardsByUser(userId);
    
    for (const card of cards) {
      if (card.id === cardId) {
        card.isDefault = true;
        this.paymentCards.set(card.id, card);
      } else if (card.isDefault) {
        card.isDefault = false;
        this.paymentCards.set(card.id, card);
      }
    }
    
    return true;
  }

  // Payment Transaction methods
  async getPaymentTransaction(id: string): Promise<PaymentTransaction | undefined> {
    return this.paymentTransactions.get(id);
  }

  async createPaymentTransaction(insertTransaction: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const id = randomUUID();
    const transaction: PaymentTransaction = {
      id,
      rideId: insertTransaction.rideId,
      userId: insertTransaction.userId,
      amount: insertTransaction.amount,
      currency: insertTransaction.currency || "ZAR",
      status: insertTransaction.status || "pending",
      peachTransactionId: insertTransaction.peachTransactionId || null,
      peachGatewayReference: insertTransaction.peachGatewayReference || null,
      paymentMethod: insertTransaction.paymentMethod,
      errorMessage: insertTransaction.errorMessage || null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.paymentTransactions.set(id, transaction);
    return transaction;
  }

  async updatePaymentTransaction(id: string, updates: Partial<PaymentTransaction>): Promise<PaymentTransaction | undefined> {
    const transaction = this.paymentTransactions.get(id);
    if (!transaction) return undefined;
    
    const updated = { ...transaction, ...updates };
    this.paymentTransactions.set(id, updated);
    return updated;
  }

  async getTransactionsByUser(userId: string): Promise<PaymentTransaction[]> {
    return Array.from(this.paymentTransactions.values()).filter(
      (transaction) => transaction.userId === userId
    );
  }

  async getTransactionByRide(rideId: string): Promise<PaymentTransaction | undefined> {
    return Array.from(this.paymentTransactions.values()).find(
      (transaction) => transaction.rideId === rideId
    );
  }
}

// PostgreSQL Storage Implementation
export class DbStorage implements IStorage {
  private db;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is required for DbStorage");
    }
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
    this.initializeDefaultAdmin();
  }

  private async initializeDefaultAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@apexride.co.za";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    
    const existing = await this.db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1);
    
    if (existing.length === 0) {
      await this.db.insert(users).values({
        name: "ApexRide Admin",
        username: "admin",
        email: adminEmail,
        password: adminPassword,
        phone: "+27123456789",
        role: "admin",
      });
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db
      .insert(users)
      .values(insertUser)
      .returning();
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await this.db.select().from(users);
  }

  // Driver methods
  async getDriver(id: string): Promise<Driver | undefined> {
    const result = await this.db
      .select()
      .from(drivers)
      .where(eq(drivers.id, id))
      .limit(1);
    return result[0];
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    const result = await this.db
      .select()
      .from(drivers)
      .where(eq(drivers.userId, userId))
      .limit(1);
    return result[0];
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const result = await this.db
      .insert(drivers)
      .values(insertDriver)
      .returning();
    return result[0];
  }

  async updateDriver(id: string, updates: Partial<Driver>): Promise<Driver | undefined> {
    const result = await this.db
      .update(drivers)
      .set(updates)
      .where(eq(drivers.id, id))
      .returning();
    return result[0];
  }

  async getAllDrivers(): Promise<Driver[]> {
    return await this.db.select().from(drivers);
  }

  async getOnlineDrivers(): Promise<Driver[]> {
    return await this.db
      .select()
      .from(drivers)
      .where(and(eq(drivers.isOnline, true), eq(drivers.status, "active")));
  }

  // Ride methods
  async getRide(id: string): Promise<Ride | undefined> {
    const result = await this.db
      .select()
      .from(rides)
      .where(eq(rides.id, id))
      .limit(1);
    return result[0];
  }

  async createRide(insertRide: InsertRide, vehicleType: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium"): Promise<Ride> {
    const pricing = this.calculatePricing(insertRide.distance, vehicleType);
    
    const result = await this.db
      .insert(rides)
      .values({
        ...insertRide,
        vehicleType,
        baseFare: pricing.baseFare,
        peakSurcharge: pricing.peakSurcharge,
        fare: pricing.totalFare,
        driverEarnings: pricing.driverEarnings,
        platformFee: pricing.platformFee,
      })
      .returning();
    return result[0];
  }

  private calculatePricing(distance: string, vehicleType: string) {
    const dist = parseFloat(distance);
    const rates: Record<string, number> = {
      ApexEconomy: 8.5,
      ApexGo: 10.0,
      ApexComfort: 12.5,
      ApexXL: 15.0,
      ApexPremium: 20.0,
    };
    
    const ratePerKm = rates[vehicleType] || rates.ApexGo;
    const baseFare = dist * ratePerKm;
    const peakSurcharge = this.isPeakHour() ? baseFare * 0.25 : 0;
    const totalFare = baseFare + peakSurcharge;
    const driverEarnings = totalFare * 0.75;
    const platformFee = totalFare * 0.25;
    
    return {
      baseFare: baseFare.toFixed(2),
      peakSurcharge: peakSurcharge.toFixed(2),
      totalFare: totalFare.toFixed(2),
      driverEarnings: driverEarnings.toFixed(2),
      platformFee: platformFee.toFixed(2),
    };
  }

  private isPeakHour(): boolean {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    return (
      (day >= 1 && day <= 5 && ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 19))) ||
      (day === 6 && hour >= 10 && hour < 14)
    );
  }

  async updateRide(id: string, updates: Partial<Ride>): Promise<Ride | undefined> {
    const result = await this.db
      .update(rides)
      .set(updates)
      .where(eq(rides.id, id))
      .returning();
    return result[0];
  }

  async getRidesByRider(riderId: string): Promise<Ride[]> {
    return await this.db
      .select()
      .from(rides)
      .where(eq(rides.riderId, riderId));
  }

  async getRidesByDriver(driverId: string): Promise<Ride[]> {
    return await this.db
      .select()
      .from(rides)
      .where(eq(rides.driverId, driverId));
  }

  async getActiveRides(): Promise<Ride[]> {
    return await this.db
      .select()
      .from(rides)
      .where(
        or(
          eq(rides.status, "requested"),
          eq(rides.status, "accepted"),
          eq(rides.status, "pickup"),
          eq(rides.status, "enroute")
        )
      );
  }

  async getAllRides(): Promise<Ride[]> {
    return await this.db.select().from(rides);
  }

  // PIN methods
  async generateSafetyPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined> {
    const ride = await this.getRide(rideId);
    if (!ride) return undefined;
    
    const plainPin = randomInt(1000, 9999).toString().padStart(4, "0");
    const hashedPin = createHash("sha256").update(plainPin).digest("hex");
    
    const updated = await this.db
      .update(rides)
      .set({ safetyPin: hashedPin, pinStatus: "pending" })
      .where(eq(rides.id, rideId))
      .returning();
    
    return { plainPin, ride: updated[0] };
  }

  async generateParcelPin(rideId: string): Promise<{ plainPin: string; ride: Ride } | undefined> {
    const ride = await this.getRide(rideId);
    if (!ride) return undefined;
    
    const plainPin = randomInt(1000, 9999).toString().padStart(4, "0");
    const hashedPin = createHash("sha256").update(plainPin).digest("hex");
    
    const updated = await this.db
      .update(rides)
      .set({ parcelPin: hashedPin })
      .where(eq(rides.id, rideId))
      .returning();
    
    return { plainPin, ride: updated[0] };
  }

  async verifySafetyPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }> {
    const ride = await this.getRide(rideId);
    if (!ride || !ride.safetyPin) return { success: false };
    
    const hashedInput = createHash("sha256").update(plainPin).digest("hex");
    if (hashedInput === ride.safetyPin) {
      const updated = await this.db
        .update(rides)
        .set({ pinStatus: "verified" })
        .where(eq(rides.id, rideId))
        .returning();
      return { success: true, ride: updated[0] };
    }
    
    const updated = await this.db
      .update(rides)
      .set({ pinStatus: "failed" })
      .where(eq(rides.id, rideId))
      .returning();
    return { success: false, ride: updated[0] };
  }

  async verifyParcelPin(rideId: string, plainPin: string): Promise<{ success: boolean; ride?: Ride }> {
    const ride = await this.getRide(rideId);
    if (!ride || !ride.parcelPin) return { success: false };
    
    const hashedInput = createHash("sha256").update(plainPin).digest("hex");
    if (hashedInput === ride.parcelPin) {
      const updated = await this.db
        .update(rides)
        .set({ pinStatus: "parcel_verified" })
        .where(eq(rides.id, rideId))
        .returning();
      return { success: true, ride: updated[0] };
    }
    
    const updated = await this.db
      .update(rides)
      .set({ pinStatus: "failed" })
      .where(eq(rides.id, rideId))
      .returning();
    return { success: false, ride: updated[0] };
  }

  // Payment Card methods
  async getPaymentCard(id: string): Promise<PaymentCard | undefined> {
    const result = await this.db
      .select()
      .from(paymentCards)
      .where(eq(paymentCards.id, id))
      .limit(1);
    return result[0];
  }

  async getPaymentCardsByUser(userId: string): Promise<PaymentCard[]> {
    return await this.db
      .select()
      .from(paymentCards)
      .where(eq(paymentCards.userId, userId));
  }

  async createPaymentCard(card: InsertPaymentCard): Promise<PaymentCard> {
    const result = await this.db
      .insert(paymentCards)
      .values(card)
      .returning();
    return result[0];
  }

  async deletePaymentCard(id: string): Promise<boolean> {
    const result = await this.db
      .delete(paymentCards)
      .where(eq(paymentCards.id, id))
      .returning();
    return result.length > 0;
  }

  async setDefaultCard(userId: string, cardId: string): Promise<boolean> {
    await this.db
      .update(paymentCards)
      .set({ isDefault: false })
      .where(eq(paymentCards.userId, userId));
    
    const result = await this.db
      .update(paymentCards)
      .set({ isDefault: true })
      .where(and(eq(paymentCards.id, cardId), eq(paymentCards.userId, userId)))
      .returning();
    
    return result.length > 0;
  }

  // Payment Transaction methods
  async getPaymentTransaction(id: string): Promise<PaymentTransaction | undefined> {
    const result = await this.db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, id))
      .limit(1);
    return result[0];
  }

  async createPaymentTransaction(transaction: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const result = await this.db
      .insert(paymentTransactions)
      .values(transaction)
      .returning();
    return result[0];
  }

  async updatePaymentTransaction(id: string, updates: Partial<PaymentTransaction>): Promise<PaymentTransaction | undefined> {
    const result = await this.db
      .update(paymentTransactions)
      .set(updates)
      .where(eq(paymentTransactions.id, id))
      .returning();
    return result[0];
  }

  async getTransactionsByUser(userId: string): Promise<PaymentTransaction[]> {
    return await this.db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
  }

  async getTransactionByRide(rideId: string): Promise<PaymentTransaction | undefined> {
    const result = await this.db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.rideId, rideId))
      .limit(1);
    return result[0];
  }
}

// Use PostgreSQL storage if DATABASE_URL is available, otherwise fall back to in-memory
export const storage = process.env.DATABASE_URL ? new DbStorage() : new MemStorage();
