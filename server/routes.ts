import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertDriverSchema, insertRideSchema } from "@shared/schema";
import { z } from "zod";
import "./types";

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
      const updates = req.body;
      
      // If status is completed, set completedAt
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
      res.status(500).json({ error: "Failed to update ride" });
    }
  });

  app.patch("/api/rides/:id/accept", async (req, res) => {
    try {
      const { id } = req.params;
      const { driverId } = req.body;
      
      const ride = await storage.updateRide(id, {
        driverId,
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
      const driver = await storage.getDriver(driverId);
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
      sendToDriver(driverUser?.id || driverId, {
        type: 'ride_assignment',
        ride: updatedRide
      });

      // Notify other drivers that ride is taken
      const onlineDrivers = await storage.getOnlineDrivers();
      onlineDrivers.forEach((d) => {
        if (d.id !== driverId) {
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
      res.status(500).json({ error: "Failed to accept ride" });
    }
  });

  app.post("/api/rides/:id/verify-safety-pin", async (req, res) => {
    try {
      const { id } = req.params;
      const { pin } = req.body;

      if (!pin) {
        return res.status(400).json({ error: "PIN is required" });
      }

      const result = await storage.verifySafetyPin(id, pin);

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
      res.status(500).json({ error: "Failed to verify safety PIN" });
    }
  });

  app.post("/api/rides/:id/verify-parcel-pin", async (req, res) => {
    try {
      const { id } = req.params;
      const { pin } = req.body;

      if (!pin) {
        return res.status(400).json({ error: "PIN is required" });
      }

      const result = await storage.verifyParcelPin(id, pin);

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

  return httpServer;
}
