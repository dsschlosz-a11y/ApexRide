import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertDriverSchema, 
  insertRideSchema,
  insertPaymentCardSchema,
  checkoutSchema,
  verifyPaymentSchema,
  chargeCardSchema,
  updateRideSchema,
  acceptRideSchema,
  verifyPinSchema
} from "@shared/schema";
import { z } from "zod";
import "./types";

// Middleware to check if user is authenticated
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user || !req.session.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

// Middleware to check if user is authenticated and is an admin
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  if (req.session.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  
  next();
}

// WebSocket client management
const clients = new Map<string, WebSocket>();
const driverClients = new Map<string, WebSocket>();
const riderClients = new Map<string, WebSocket>();
const adminClients = new Set<WebSocket>();

function broadcast(message: any) {
  const data = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

function sendToDriver(driverId: string, message: any) {
  const client = driverClients.get(driverId);
  if (client && client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(message));
  }
}

function sendToRider(riderId: string, message: any) {
  const client = riderClients.get(riderId);
  if (client && client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(message));
  }
}

function broadcastToAdmins(message: any) {
  const data = JSON.stringify(message);
  adminClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let clientId: string | undefined;
    let clientType: 'driver' | 'rider' | 'admin' | undefined;

    ws.on('message', async (data: string) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case 'register':
            clientId = message.userId;
            clientType = message.role;
            if (clientId) {
              clients.set(clientId, ws);
              
              if (clientType === 'driver') {
                driverClients.set(clientId, ws);
              } else if (clientType === 'rider') {
                riderClients.set(clientId, ws);
              } else if (clientType === 'admin') {
                adminClients.add(ws);
              }
              
              ws.send(JSON.stringify({ type: 'registered', userId: clientId }));
            }
            break;

          case 'driver_location':
            if (clientType === 'driver' && clientId) {
              const driverId = clientId;
              broadcast({
                type: 'driver_location_update',
                driverId,
                location: message.location
              });
            }
            break;

          case 'ride_status_update':
            broadcast({
              type: 'ride_status_changed',
              rideId: message.rideId,
              status: message.status
            });
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (clientId) {
        const id = clientId;
        clients.delete(id);
        driverClients.delete(id);
        riderClients.delete(id);
        adminClients.delete(ws);
      }
    });
  });

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const user = await storage.createUser(data);
      
      // Don't send password back
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.user = user;

      // Check if user is a driver
      let driver = null;
      if (user.role === "driver") {
        driver = await storage.getDriverByUserId(user.id);
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, driver });
    } catch (error) {
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Driver routes
  app.post("/api/drivers", async (req, res) => {
    try {
      const data = insertDriverSchema.parse(req.body);
      const driver = await storage.createDriver(data);
      
      broadcastToAdmins({
        type: 'new_driver_application',
        driver
      });
      
      res.json(driver);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create driver" });
    }
  });

  app.get("/api/drivers", requireAdmin, async (req, res) => {
    try {
      const drivers = await storage.getAllDrivers();
      
      // Get user details for each driver
      const driversWithUsers = await Promise.all(
        drivers.map(async (driver) => {
          const user = await storage.getUser(driver.userId);
          return { ...driver, user };
        })
      );
      
      res.json(driversWithUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });

  app.get("/api/drivers/online", async (req, res) => {
    try {
      const drivers = await storage.getOnlineDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch online drivers" });
    }
  });

  app.patch("/api/drivers/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const driver = await storage.updateDriver(id, updates);
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }

      broadcastToAdmins({
        type: 'driver_updated',
        driver
      });
      
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to update driver" });
    }
  });

  app.patch("/api/drivers/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { isOnline } = req.body;
      
      const driver = await storage.updateDriver(id, { isOnline });
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }

      broadcast({
        type: 'driver_status_changed',
        driverId: id,
        isOnline
      });
      
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to update driver status" });
    }
  });

  app.patch("/api/drivers/:id/banking", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Verify user is authenticated and updating their own driver profile
      if (!req.session.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const driver = await storage.getDriver(id);
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }

      // Ensure driver can only update their own banking details
      if (driver.userId !== req.session.user.id && req.session.user.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Validate banking details with Zod
      const bankingSchema = z.object({
        bankName: z.string().min(1, "Bank name is required"),
        accountHolderName: z.string().min(1, "Account holder name is required"),
        accountNumber: z.string().min(1, "Account number is required"),
        accountType: z.enum(["savings", "cheque"]),
        branchCode: z.string().min(1, "Branch code is required"),
      });

      const validatedData = bankingSchema.parse(req.body);
      
      const updatedDriver = await storage.updateDriver(id, validatedData);
      
      if (!updatedDriver) {
        return res.status(404).json({ error: "Driver not found" });
      }

      res.json(updatedDriver);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update banking details" });
    }
  });

  // Ride routes
  app.post("/api/rides", async (req, res) => {
    try {
      const data = insertRideSchema.parse(req.body);
      const ride = await storage.createRide(data, data.vehicleType);
      
      // Notify all online drivers
      const onlineDrivers = await storage.getOnlineDrivers();
      onlineDrivers.forEach((driver) => {
        sendToDriver(driver.userId, {
          type: 'new_ride_request',
          ride
        });
      });

      broadcastToAdmins({
        type: 'new_ride_created',
        ride
      });
      
      res.json(ride);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create ride" });
    }
  });

  app.get("/api/rides", async (req, res) => {
    try {
      const rides = await storage.getAllRides();
      res.json(rides);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rides" });
    }
  });

  app.get("/api/rides/active", async (req, res) => {
    try {
      const rides = await storage.getActiveRides();
      res.json(rides);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active rides" });
    }
  });

  app.get("/api/rides/rider/:riderId", async (req, res) => {
    try {
      const { riderId } = req.params;
      const rides = await storage.getRidesByRider(riderId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rider rides" });
    }
  });

  app.get("/api/rides/driver/:driverId", async (req, res) => {
    try {
      const { driverId } = req.params;
      const rides = await storage.getRidesByDriver(driverId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch driver rides" });
    }
  });

  app.patch("/api/rides/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // SECURITY: Validate updates to prevent fare/pricing tampering
      // The schema explicitly blocks fare, baseFare, peakSurcharge, etc.
      const validatedUpdates = updateRideSchema.parse(req.body);
      
      // If status is completed, set completedAt
      const updates: any = { ...validatedUpdates };
      if (updates.status === "completed") {
        updates.completedAt = new Date();
      }
      
      const ride = await storage.updateRide(id, updates);
      if (!ride) {
        return res.status(404).json({ error: "Ride not found" });
      }

      // Notify rider
      sendToRider(ride.riderId, {
        type: 'ride_updated',
        ride
      });

      // Notify driver if assigned
      if (ride.driverId) {
        sendToDriver(ride.driverId, {
          type: 'ride_updated',
          ride
        });
      }

      broadcastToAdmins({
        type: 'ride_updated',
        ride
      });
      
      res.json(ride);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid ride update", 
          message: "Cannot modify pricing or restricted fields",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to update ride" });
    }
  });

  app.patch("/api/rides/:id/accept", async (req, res) => {
    try {
      const { id } = req.params;
      
      // SECURITY: Validate request to prevent tampering
      const validatedData = acceptRideSchema.parse(req.body);
      
      // SECURITY: Update only specific fields - pricing is locked in createRide
      const ride = await storage.updateRide(id, {
        driverId: validatedData.driverId,
        status: "accepted"
      });
      
      if (!ride) {
        return res.status(404).json({ error: "Ride not found" });
      }

      // Generate safety PIN
      const pinResult = await storage.generateSafetyPin(id);
      const updatedRide = pinResult?.ride || ride;
      const safetyPin = pinResult?.plainPin;

      // Generate parcel PIN if this is a parcel delivery
      let parcelPin: string | undefined;
      if (updatedRide.serviceType === "parcel") {
        const parcelPinResult = await storage.generateParcelPin(id);
        parcelPin = parcelPinResult?.plainPin;
      }

      // Get driver details
      const driver = await storage.getDriver(validatedData.driverId);
      const driverUser = driver ? await storage.getUser(driver.userId) : null;

      // Notify rider with safety PIN
      sendToRider(updatedRide.riderId, {
        type: 'ride_accepted',
        ride: updatedRide,
        driver,
        driverUser,
        safetyPin,
        parcelPin
      });

      // Notify driver (without PINs - driver will enter safety PIN)
      sendToDriver(driverUser?.id || validatedData.driverId, {
        type: 'ride_assignment',
        ride: updatedRide
      });

      // Notify other drivers that ride is taken
      const onlineDrivers = await storage.getOnlineDrivers();
      onlineDrivers.forEach((d) => {
        if (d.id !== validatedData.driverId) {
          sendToDriver(d.userId, {
            type: 'ride_taken',
            rideId: id
          });
        }
      });

      broadcastToAdmins({
        type: 'ride_accepted',
        ride: updatedRide
      });
      
      res.json(updatedRide);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to accept ride" });
    }
  });

  app.post("/api/rides/:id/verify-safety-pin", async (req, res) => {
    try {
      const { id } = req.params;
      
      // SECURITY: Validate PIN format
      const validatedData = verifyPinSchema.parse(req.body);

      const result = await storage.verifySafetyPin(id, validatedData.pin);

      if (result.success && result.ride) {
        // Notify rider that PIN was verified
        sendToRider(result.ride.riderId, {
          type: 'safety_pin_verified',
          ride: result.ride
        });

        // Notify driver
        if (result.ride.driverId) {
          sendToDriver(result.ride.driverId, {
            type: 'safety_pin_verified',
            ride: result.ride
          });
        }

        broadcastToAdmins({
          type: 'safety_pin_verified',
          ride: result.ride
        });

        res.json({ success: true, ride: result.ride });
      } else {
        res.status(400).json({ success: false, error: "Invalid PIN" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid PIN format",
          message: "PIN must be exactly 4 digits",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to verify safety PIN" });
    }
  });

  app.post("/api/rides/:id/verify-parcel-pin", async (req, res) => {
    try {
      const { id } = req.params;
      
      // SECURITY: Validate PIN format
      const validatedData = verifyPinSchema.parse(req.body);

      const result = await storage.verifyParcelPin(id, validatedData.pin);

      if (result.success && result.ride) {
        // Notify rider that parcel was delivered
        sendToRider(result.ride.riderId, {
          type: 'parcel_delivered',
          ride: result.ride
        });

        // Notify driver
        if (result.ride.driverId) {
          sendToDriver(result.ride.driverId, {
            type: 'parcel_delivered',
            ride: result.ride
          });
        }

        broadcastToAdmins({
          type: 'parcel_delivered',
          ride: result.ride
        });

        res.json({ success: true, ride: result.ride });
      } else {
        res.status(400).json({ success: false, error: "Invalid PIN" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid PIN format",
          message: "PIN must be exactly 4 digits",
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to verify parcel PIN" });
    }
  });

  // User routes
  app.get("/api/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Don't send passwords
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Stats routes for admin
  app.get("/api/stats", requireAdmin, async (req, res) => {
    try {
      const activeRides = await storage.getActiveRides();
      const onlineDrivers = await storage.getOnlineDrivers();
      const allUsers = await storage.getAllUsers();
      const allRides = await storage.getAllRides();

      // Calculate today's revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayRides = allRides.filter(
        (ride) => ride.createdAt && new Date(ride.createdAt) >= today && ride.status === "completed"
      );
      const todayRevenue = todayRides.reduce(
        (sum, ride) => sum + parseFloat(ride.fare),
        0
      );

      res.json({
        activeRidesCount: activeRides.length,
        onlineDriversCount: onlineDrivers.length,
        todayRevenue: todayRevenue.toFixed(2),
        totalUsers: allUsers.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Payment routes
  const { peachPayments } = await import("./peach-payments.js");

  // Get user's saved payment cards
  app.get("/api/payment/cards", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const cards = await storage.getPaymentCardsByUser(userId);
      res.json(cards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment cards" });
    }
  });

  // Prepare a checkout session for adding a card or making a payment
  app.post("/api/payment/checkout", requireAuth, async (req, res) => {
    try {
      const validatedData = checkoutSchema.parse(req.body);
      const userId = req.session.userId!;
      
      // Get ride to determine payment amount
      const ride = await storage.getRide(validatedData.rideId);
      if (!ride) {
        return res.status(404).json({ error: "Ride not found" });
      }
      
      if (ride.riderId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const checkoutId = await peachPayments.prepareCheckout(
        ride.fare, 
        `ride-${validatedData.rideId}`
      );
      
      // Return complete widget URL for frontend to load
      const baseUrl = peachPayments.getCheckoutScriptUrl();
      
      res.json({ 
        checkoutId,
        widgetUrl: `${baseUrl}?checkoutId=${checkoutId}`,
        amount: ride.fare
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      console.error("Checkout preparation error:", error);
      res.status(500).json({ error: "Failed to prepare checkout" });
    }
  });

  // Verify and save payment after checkout completes
  app.post("/api/payment/verify", requireAuth, async (req, res) => {
    try {
      const validatedData = verifyPaymentSchema.parse(req.body);
      const userId = req.session.userId!;

      // Get payment status from Peach
      const paymentResult = await peachPayments.getPaymentStatus(validatedData.resourcePath);
      
      // Check if payment was successful
      if (!peachPayments.isPaymentSuccessful(paymentResult.result.code)) {
        return res.status(400).json({ 
          error: "Payment failed",
          message: paymentResult.result.description 
        });
      }

      // SECURITY: Verify the ride belongs to this user
      const ride = await storage.getRide(validatedData.rideId);
      if (!ride || ride.riderId !== userId) {
        return res.status(403).json({ error: "Ride not found or access denied" });
      }

      // SECURITY: Use the amount from Peach's response, not from our database
      // This prevents tampering with the local fare amount
      const paidAmount = parseFloat(paymentResult.amount);
      const expectedAmount = parseFloat(ride.fare);
      
      // Allow small floating point differences (1 cent)
      if (Math.abs(paidAmount - expectedAmount) > 0.01) {
        console.error(`Payment amount mismatch: expected ${expectedAmount}, got ${paidAmount}`);
        return res.status(400).json({ 
          error: "Payment amount mismatch",
          message: "The payment amount does not match the ride fare"
        });
      }

      // Save card ONLY if user explicitly consented AND registration ID is available
      if (validatedData.saveCard && paymentResult.registrationId && paymentResult.card) {
        await storage.createPaymentCard({
          userId,
          peachPaymentKey: paymentResult.registrationId,
          cardholderName: paymentResult.card.holder,
          cardBrand: paymentResult.card.brand,
          last4Digits: paymentResult.card.last4Digits,
          expiryMonth: paymentResult.card.expiryMonth,
          expiryYear: paymentResult.card.expiryYear,
          isDefault: false,
        });
      }

      // Create payment transaction record using Peach's confirmed amount
      await storage.createPaymentTransaction({
        rideId: validatedData.rideId,
        userId,
        amount: paidAmount.toString(),
        currency: paymentResult.currency || "ZAR",
        status: "completed",
        peachTransactionId: paymentResult.id,
        peachGatewayReference: paymentResult.id,
        paymentMethod: "card",
      });

      // Update ride payment status
      await storage.updateRide(validatedData.rideId, {
        paymentStatus: "completed",
      });

      res.json({ 
        success: true,
        transactionId: paymentResult.id,
        amount: paidAmount
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      console.error("Payment verification error:", error);
      res.status(500).json({ error: "Failed to verify payment" });
    }
  });

  // Charge a saved card
  app.post("/api/payment/charge", requireAuth, async (req, res) => {
    try {
      const validatedData = chargeCardSchema.parse(req.body);
      const userId = req.session.userId!;

      const card = await storage.getPaymentCard(validatedData.paymentCardId);
      if (!card || card.userId !== userId) {
        return res.status(403).json({ error: "Card not found or access denied" });
      }

      const ride = await storage.getRide(validatedData.rideId);
      if (!ride || ride.riderId !== userId) {
        return res.status(403).json({ error: "Ride not found or access denied" });
      }

      // Charge the registered card
      const paymentResult = await peachPayments.chargeRegisteredCard(
        card.peachPaymentKey,
        ride.fare,
        `ride-${validatedData.rideId}`
      );

      // Check if payment was successful
      if (!peachPayments.isPaymentSuccessful(paymentResult.result.code)) {
        return res.status(400).json({ 
          error: "Payment failed",
          message: paymentResult.result.description 
        });
      }

      // SECURITY: Verify charged amount matches what Peach actually processed
      const chargedAmount = parseFloat(paymentResult.amount);
      const expectedAmount = parseFloat(ride.fare);
      
      if (Math.abs(chargedAmount - expectedAmount) > 0.01) {
        console.error(`Charge amount mismatch: expected ${expectedAmount}, got ${chargedAmount}`);
        return res.status(500).json({ error: "Payment amount mismatch" });
      }

      // Create payment transaction record using Peach's confirmed amount
      await storage.createPaymentTransaction({
        rideId: validatedData.rideId,
        userId,
        amount: chargedAmount.toString(),
        currency: paymentResult.currency || "ZAR",
        status: "completed",
        peachTransactionId: paymentResult.id,
        peachGatewayReference: paymentResult.id,
        paymentMethod: "card",
      });

      // Update ride payment status
      await storage.updateRide(validatedData.rideId, {
        paymentStatus: "completed",
        paymentCardId: validatedData.paymentCardId,
      });

      res.json({ 
        success: true,
        transactionId: paymentResult.id,
        amount: chargedAmount
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      console.error("Payment charge error:", error);
      res.status(500).json({ error: "Failed to process payment" });
    }
  });

  // Delete a payment card
  app.delete("/api/payment/cards/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId!;

      const card = await storage.getPaymentCard(id);
      if (!card || card.userId !== userId) {
        return res.status(403).json({ error: "Card not found or access denied" });
      }

      await storage.deletePaymentCard(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete card" });
    }
  });

  // Set default payment card
  app.post("/api/payment/cards/:id/default", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId!;

      const card = await storage.getPaymentCard(id);
      if (!card || card.userId !== userId) {
        return res.status(403).json({ error: "Card not found or access denied" });
      }

      await storage.setDefaultCard(userId, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to set default card" });
    }
  });

  // Get payment transactions history
  app.get("/api/payment/transactions", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const transactions = await storage.getTransactionsByUser(userId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  return httpServer;
}
