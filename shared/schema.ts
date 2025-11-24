import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["rider", "driver", "admin"] }).notNull().default("rider"),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const drivers = pgTable("drivers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  vehicleType: text("vehicle_type", { enum: ["ApexEconomy", "ApexGo", "ApexComfort", "ApexXL", "ApexPremium"] }).notNull(),
  vehicleMake: text("vehicle_make").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleYear: text("vehicle_year").notNull(),
  licensePlate: text("license_plate").notNull(),
  driversLicense: text("drivers_license").notNull(),
  vehicleRegistration: text("vehicle_registration").notNull(),
  vehicleInsurance: text("vehicle_insurance").notNull(),
  operatingPermit: text("operating_permit").notNull(),
  dekraRoadworthy: text("dekra_roadworthy").notNull(),
  bankName: text("bank_name"),
  accountHolderName: text("account_holder_name"),
  accountNumber: text("account_number"),
  accountType: text("account_type", { enum: ["savings", "cheque"] }),
  branchCode: text("branch_code"),
  status: text("status", { enum: ["pending", "active", "suspended"] }).notNull().default("pending"),
  isOnline: boolean("is_online").notNull().default(false),
  currentLat: decimal("current_lat", { precision: 10, scale: 7 }),
  currentLng: decimal("current_lng", { precision: 10, scale: 7 }),
  rating: decimal("rating", { precision: 2, scale: 1 }).default("5.0"),
  totalTrips: text("total_trips").notNull().default("0"),
});

export const rides = pgTable("rides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  riderId: varchar("rider_id").notNull(),
  driverId: varchar("driver_id"),
  pickupLocation: text("pickup_location").notNull(),
  pickupLat: decimal("pickup_lat", { precision: 10, scale: 7 }).notNull(),
  pickupLng: decimal("pickup_lng", { precision: 10, scale: 7 }).notNull(),
  dropoffLocation: text("dropoff_location").notNull(),
  dropoffLat: decimal("dropoff_lat", { precision: 10, scale: 7 }).notNull(),
  dropoffLng: decimal("dropoff_lng", { precision: 10, scale: 7 }).notNull(),
  vehicleType: text("vehicle_type", { enum: ["ApexEconomy", "ApexGo", "ApexComfort", "ApexXL", "ApexPremium"] }).notNull(),
  status: text("status", { enum: ["requested", "accepted", "pickup", "enroute", "completed", "cancelled"] }).notNull().default("requested"),
  serviceType: text("service_type", { enum: ["standard", "parcel"] }).notNull().default("standard"),
  recipientName: text("recipient_name"),
  recipientPhone: text("recipient_phone"),
  safetyPin: text("safety_pin"),
  parcelPin: text("parcel_pin"),
  pinStatus: text("pin_status", { enum: ["pending", "verified", "parcel_verified", "failed"] }).default("pending"),
  baseFare: decimal("base_fare", { precision: 10, scale: 2 }).notNull(),
  peakSurcharge: decimal("peak_surcharge", { precision: 10, scale: 2 }).notNull().default("0"),
  fare: decimal("fare", { precision: 10, scale: 2 }).notNull(),
  driverEarnings: decimal("driver_earnings", { precision: 10, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).notNull(),
  distance: decimal("distance", { precision: 6, scale: 2 }).notNull(),
  paymentMethod: text("payment_method", { enum: ["cash", "card"] }).notNull().default("cash"),
  paymentCardId: varchar("payment_card_id"),
  paymentStatus: text("payment_status", { enum: ["pending", "processing", "completed", "failed"] }).default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const paymentCards = pgTable("payment_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  peachPaymentKey: text("peach_payment_key").notNull(),
  cardholderName: text("cardholder_name").notNull(),
  cardBrand: text("card_brand").notNull(),
  last4Digits: text("last4_digits").notNull(),
  expiryMonth: text("expiry_month").notNull(),
  expiryYear: text("expiry_year").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const paymentTransactions = pgTable("payment_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rideId: varchar("ride_id").notNull(),
  userId: varchar("user_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("ZAR"),
  status: text("status", { enum: ["pending", "processing", "completed", "failed", "refunded"] }).notNull().default("pending"),
  peachTransactionId: text("peach_transaction_id"),
  peachGatewayReference: text("peach_gateway_reference"),
  paymentMethod: text("payment_method").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDriverSchema = createInsertSchema(drivers).omit({
  id: true,
  rating: true,
  totalTrips: true,
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  createdAt: true,
  completedAt: true,
  driverId: true,
  baseFare: true,
  peakSurcharge: true,
  fare: true,
  driverEarnings: true,
  platformFee: true,
  safetyPin: true,
  parcelPin: true,
  pinStatus: true,
  paymentStatus: true,
});

export const insertPaymentCardSchema = createInsertSchema(paymentCards).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Payment operation schemas
export const checkoutSchema = z.object({
  rideId: z.string().uuid(),
});

export const verifyPaymentSchema = z.object({
  rideId: z.string().uuid(),
  checkoutId: z.string(),
  resourcePath: z.string(),
  saveCard: z.boolean().optional().default(false),
});

export const chargeCardSchema = z.object({
  rideId: z.string().uuid(),
  paymentCardId: z.string().uuid(),
});

// Ride update schema - explicitly prevents modifying pricing fields
export const updateRideSchema = z.object({
  status: z.enum(["requested", "accepted", "pickup", "enroute", "completed", "cancelled"]).optional(),
  driverId: z.string().uuid().optional(),
  pinStatus: z.enum(["pending", "verified", "parcel_verified", "failed"]).optional(),
  paymentStatus: z.enum(["pending", "processing", "completed", "failed"]).optional(),
  paymentCardId: z.string().uuid().optional(),
  currentLat: z.string().optional(),
  currentLng: z.string().optional(),
}).strict(); // Reject any extra fields to prevent fare/pricing manipulation

// Accept ride schema - validates driver accepting a ride
export const acceptRideSchema = z.object({
  driverId: z.string().uuid(),
}).strict();

// PIN verification schemas
export const verifyPinSchema = z.object({
  pin: z.string().length(4).regex(/^\d{4}$/, "PIN must be 4 digits"),
}).strict();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type Ride = typeof rides.$inferSelect;
export type InsertPaymentCard = z.infer<typeof insertPaymentCardSchema>;
export type PaymentCard = typeof paymentCards.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type CheckoutRequest = z.infer<typeof checkoutSchema>;
export type VerifyPaymentRequest = z.infer<typeof verifyPaymentSchema>;
export type ChargeCardRequest = z.infer<typeof chargeCardSchema>;
