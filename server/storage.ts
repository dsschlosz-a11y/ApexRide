import { 
  type User, type InsertUser, 
  type Driver, type InsertDriver, 
  type Ride, type InsertRide,
  type PaymentCard, type InsertPaymentCard,
  type PaymentTransaction, type InsertPaymentTransaction
} from "@shared/schema";
import { randomUUID, randomInt, createHash } from "crypto";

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

export const storage = new MemStorage();
