# ApexRide - E-Hailing Progressive Web App

## Overview
ApexRide is an E-Hailing (ride-hailing) Progressive Web App for South Africa. The platform connects riders with drivers for safe, reliable transportation across major cities including Johannesburg, Pretoria, Durban, Cape Town, Port Elizabeth (Gqeberha), and Bloemfontein.

## Key Features
- **Rider App**: Request rides with real-time tracking and transparent pricing
- **Driver App**: Accept ride requests, manage earnings, and track trips
- **Admin Panel**: Oversee driver management, monitor active rides, and view analytics
- **Real-time Updates**: WebSocket-based communication for live ride matching and status updates
- **Fixed Pricing**: No surge pricing - riders see upfront what they pay
- **Payment Options**: Cash or card payment methods

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, WebSocket (ws)
- **Storage**: In-memory storage (MemStorage)
- **Real-time**: WebSocket for live updates

## User Roles
1. **Rider**: Books rides, tracks drivers, views ride history
2. **Driver**: Accepts rides, navigates to pickups, manages trips and earnings
3. **Admin**: Manages driver approvals, monitors platform activity, views statistics

## Project Structure
- `/client`: React frontend application
  - `/src/pages`: Main application pages (HomePage, RiderPage, DriverPage, AdminPage, LoginPage)
  - `/src/components`: Reusable UI components
  - `/src/lib`: Utilities (auth, WebSocket, queryClient)
- `/server`: Express backend
  - `routes.ts`: API routes and WebSocket server
  - `storage.ts`: In-memory data storage
- `/shared`: Shared types and schemas (Drizzle + Zod)

## API Endpoints
- `POST /api/auth/register`: Register new user
- `POST /api/auth/login`: Login user
- `GET /api/drivers`: List all drivers
- `POST /api/drivers`: Create driver profile
- `PATCH /api/drivers/:id`: Update driver information
- `POST /api/rides`: Create new ride request
- `GET /api/rides`: List all rides
- `PATCH /api/rides/:id`: Update ride status
- `PATCH /api/rides/:id/accept`: Driver accepts ride
- `GET /api/stats`: Admin statistics

## WebSocket Events
- `register`: Client registers with userId and role
- `new_ride_request`: Notifies drivers of new ride
- `ride_accepted`: Notifies rider that driver accepted
- `ride_updated`: Status updates for ongoing rides
- `driver_location_update`: Real-time driver location
- `driver_status_changed`: Driver goes online/offline

## Admin Access
The admin panel is protected and only accessible to users with the "admin" role.

**Default Admin Credentials (IMPORTANT - Change after first login):**
- Email: `admin@apexride.co.za`
- Password: `admin123`

The admin panel includes:
- Real-time statistics (active rides, online drivers, revenue, total users)
- Driver management (approve/suspend drivers)
- Live map view of active rides
- Ride history and monitoring

**Security Features:**
- Session-based authentication using express-session
- Backend route protection with admin middleware
- Admin-only access to sensitive endpoints (/api/stats, /api/drivers, /api/users)
- Session cookies with httpOnly flag for XSS protection

**Security Note:** The default admin user is automatically created when the application starts. For production use, you should:
1. Change the default password immediately after first login
2. Set custom admin credentials using environment variables (ADMIN_EMAIL, ADMIN_PASSWORD)
3. Set a secure SESSION_SECRET environment variable
4. Migrate from in-memory storage to a persistent database (PostgreSQL)
5. Implement password hashing (bcrypt or similar)

## Mobile Responsiveness
The application is fully responsive and optimized for mobile devices:
- Hamburger menu navigation on small screens
- Responsive text sizing and layouts
- Touch-friendly buttons and controls
- Optimized hero section for mobile viewports
- Responsive grid layouts for service areas and features

## Service Areas
ApexRide now serves major cities across South Africa with interactive maps:
- Johannesburg
- Pretoria
- Durban
- Cape Town
- Port Elizabeth (Gqeberha)
- Bloemfontein

Each service area includes an embedded Google Map for easy location reference.

## Recent Changes
- **Expanded Service Areas**: Updated from Cape Town-only to all major South African cities
- **Added Interactive Maps**: Embedded Google Maps for each service area
- **Mobile Optimization**: Implemented responsive navigation with hamburger menu
- **Admin Authentication**: Added role-based access control for admin panel
- **Default Admin User**: Automatically creates admin user on startup
- Implemented full backend with storage, API routes, and WebSocket support
- Added authentication system with login/register
- Created real-time ride matching between riders and drivers
- Added payment method selection (cash/card)
- Fixed TypeScript errors in storage and routes
