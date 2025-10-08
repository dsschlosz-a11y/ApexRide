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
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type Ride = typeof rides.$inferSelect;
