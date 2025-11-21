# ApexRide - E-Hailing Progressive Web App

## Overview
ApexRide is an E-Hailing (ride-hailing) Progressive Web App for South Africa. The platform connects riders with drivers for safe, reliable transportation across major cities including Johannesburg, Pretoria, Durban, Cape Town, Port Elizabeth (Gqeberha), and Bloemfontein.

## Key Features
- **Rider App**: Request rides with real-time tracking and transparent pricing
- **Book for Others**: Riders can request rides for friends or family members with recipient name and phone
- **Driver App**: Accept ride requests, manage earnings, and track trips
- **Admin Panel**: Oversee driver management, monitor active rides, and view analytics
- **Real-time Updates**: WebSocket-based communication for live ride matching and status updates
- **Live Interactive Maps**: Google Maps integration for both riders and drivers showing pickup/dropoff locations and real-time driver tracking
- **Fixed Pricing**: No surge pricing - riders see upfront what they pay
- **Payment Options**: Cash or card payment methods
- **Dedicated Signup Flows**: Separate signup processes for riders and drivers with comprehensive onboarding
- **Safety PIN Verification**: 4-digit PIN system to verify rider-driver match before starting trips
- **Parcel Delivery Service**: Dedicated parcel delivery option with PIN-based confirmation
- **Emergency SOS Button**: One-tap emergency contact button (021 480 7700) accessible from hamburger menu on all pages

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, WebSocket (ws)
- **Maps**: Google Maps JavaScript API, Places API
- **Storage**: In-memory storage (MemStorage)
- **Real-time**: WebSocket for live updates

## Setup for GitHub/Local Development

If you've downloaded this project from GitHub or are running it locally (not on Replit), you need to configure your own Google Maps API key:

### 1. Get a Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** > **Library**
4. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
5. Go to **APIs & Services** > **Credentials**
6. Click **Create Credentials** > **API Key**
7. Copy your API key

### 2. Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and replace the placeholder with your actual API key:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=AIzaSy...your_actual_key_here
   ```
3. **Important**: Restart the dev server after editing `.env`

### 3. Install and Run
```bash
npm install
npm run dev
```

**Notes**: 
- On Replit, the Google Maps API key is managed as a secret and automatically configured
- Without a valid API key, maps will not load and address autocomplete will be disabled
- Check browser console (F12) for specific error messages if maps aren't working

## User Roles
1. **Rider**: Books rides, tracks drivers, views ride history
2. **Driver**: Accepts rides, navigates to pickups, manages trips and earnings
3. **Admin**: Manages driver approvals, monitors platform activity, views statistics

## Project Structure
- `/client`: React frontend application
  - `/src/pages`: Main application pages (HomePage, RiderPage, RiderSignupPage, DriverPage, DriverSignupPage, AdminPage, LoginPage)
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
- `PATCH /api/rides/:id/accept`: Driver accepts ride (generates safety PIN and parcel PIN for parcel deliveries)
- `POST /api/rides/:id/verify-safety-pin`: Verify rider safety PIN
- `POST /api/rides/:id/verify-parcel-pin`: Verify parcel delivery PIN
- `GET /api/stats`: Admin statistics

## WebSocket Events
- `register`: Client registers with userId and role
- `new_ride_request`: Notifies drivers of new ride
- `ride_accepted`: Notifies rider that driver accepted (includes safety PIN and parcel PIN)
- `ride_updated`: Status updates for ongoing rides
- `driver_location_update`: Real-time driver location
- `driver_status_changed`: Driver goes online/offline
- `safety_pin_verified`: Notifies rider and driver that PIN was verified
- `parcel_delivered`: Notifies all parties that parcel was successfully delivered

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

## Vehicle Types & Pricing
ApexRide offers 5 vehicle classes to suit different rider needs:
- **ApexEconomy**: R35 base fare (1-4 passengers) - Budget-friendly option
- **ApexGo**: R45 base fare (1-4 passengers) - Standard sedan service
- **ApexComfort**: R60 base fare (1-4 passengers) - Premium comfort vehicles
- **ApexXL**: R75 base fare (1-6 passengers) - Larger vehicles for groups
- **ApexPremium**: R95 base fare (1-4 passengers) - Luxury vehicle experience

### Peak Period Surcharge
- **Peak Hours**: Monday to Friday, 7am-9am and 5pm-7pm
- **Surcharge Rate**: Fixed 25% surcharge on base fare during peak periods
- **Transparency**: Riders see fare breakdown showing base fare, peak surcharge (if applicable), and total fare

### Driver Commission
- **Driver Earnings**: 75% of total fare (including peak surcharge)
- **Platform Fee**: 25% of total fare
- All earnings are calculated automatically and stored per ride for transparent payout tracking

## User Signup & Onboarding

### Rider Signup
- **Route**: `/rider/signup`
- **Process**: Simple one-step form collecting:
  - Full name
  - Email address
  - Username
  - Phone number
  - Password
- After signup, riders are automatically logged in and redirected to the booking interface

### Driver Signup
- **Route**: `/driver/signup`
- **Process**: Multi-step onboarding (3 steps):
  
  **Step 1 - Account Information:**
  - Full name
  - Email address
  - Username
  - Phone number
  - Password
  
  **Step 2 - Vehicle Details:**
  - Vehicle type (ApexEconomy/ApexGo/ApexComfort/ApexXL/ApexPremium)
  - Vehicle make (e.g., Toyota)
  - Vehicle model (e.g., Corolla)
  - Vehicle year
  - License plate number
  
  **Step 3 - Document Uploads:**
  - Driver's license (image or PDF)
  - Vehicle registration document (image or PDF)
  - **Vehicle insurance** (image or PDF)
  - **Operating permit** (image or PDF)
  - **DEKRA roadworthy certificate** (image or PDF)
  
  **Step 4 - Banking Details:**
  - Bank name (major South African banks supported)
  - Account holder name
  - Account type (Savings/Cheque)
  - Account number
  - Branch code
  
- All documents and banking information are required for driver application submission
- Driver applications start with "pending" status and require admin approval
- After signup, drivers are logged in but must wait for admin approval before going online

### Authentication Flow
- Both rider and driver apps show welcome screens with signup/login options when not authenticated
- Users can navigate between rider and driver apps from the welcome screens
- Existing users can use the general login page (`/login`) which works for all roles

## Recent Changes
- **Emergency SOS Button**: Added prominent emergency contact button (021 480 7700) in hamburger menus across HomePage, RiderPage, and DriverPage. Uses tel: link for one-tap calling with red destructive styling for high visibility. Includes logout and other utility functions in the menu.
- **Driver Tracking with Live Maps**: Replaced the "Finding Driver..." splash screen with a live Google Map showing pickup and dropoff locations immediately when a ride is booked. When a driver accepts, the map displays real-time driver location tracking via WebSocket updates, providing an Uber/Bolt-like experience. Maps automatically fit bounds to show all markers.
- **Address Autocomplete**: Implemented Google Places Autocomplete for pickup and dropoff location inputs in the rider app. Users type to search for South African locations, select from suggestions, and coordinates are automatically extracted. Includes validation to ensure addresses are selected from autocomplete (not manually typed) to guarantee accurate coordinates. Helper text guides users to select from dropdown when needed.
- **Book Rides for Others**: Riders can now book rides for friends or family members. When booking, riders can select "For someone else" and provide recipient name and phone number. The driver sees this recipient information prominently displayed in a highlighted card during both the ride request and active trip phases.
- **Driver Profile Bug Fix**: Fixed driver signup flow to properly store driver profile in auth context and localStorage after application submission. Drivers no longer get stuck in "Driver Profile Required" loop after signup and admin approval.
- **Driver Banking for Payouts**: Added comprehensive banking information collection during driver signup (Step 4) including bank name, account holder, account type, account number, and branch code. Admin panel displays banking details in a modal with UI-level masked account numbers (showing first 2 and last 3 digits). **Security Note**: For production use, implement server-side masking to prevent full account numbers from being transmitted in API responses.
- **Safety PIN Verification System**: Implemented 4-digit PIN verification to match riders and drivers before starting trips. When a driver accepts a ride, a safety PIN is generated and sent to the rider. The driver must enter this PIN (provided by the rider) to verify identity before starting the trip.
- **Parcel Delivery Service**: Added parcel delivery option as a service type. Riders can select "Parcel Delivery" when booking. For parcel rides, an additional parcel PIN is generated and given to the rider, who provides it to the driver upon successful delivery to confirm the parcel was received.
- **PIN Security**: All PINs are hashed using SHA-256 before storage. Plain-text PINs are only transmitted once via secure WebSocket to the rider and are never logged or stored.
- **Live Map Tracking**: Integrated Google Maps for both riders and drivers with real-time trip tracking showing pickup, dropoff, and driver locations with automatic bounds fitting
- **Peak Period Surcharge**: Implemented 25% surcharge during peak hours (Mon-Fri, 7-9am & 5-7pm) with transparent fare breakdown
- **Driver Commission System**: Fixed 75% commission for drivers, 25% platform fee, with automatic calculation and tracking
- **Expanded Vehicle Types**: Added ApexEconomy (R35) and ApexPremium (R95) vehicle classes, bringing total to 5 vehicle types with pricing from R35 to R95
- **Dedicated Signup Flows**: Implemented separate signup processes for riders and drivers
- **Driver Document Verification**: Added DEKRA roadworthy certificate requirement for driver applications
- **Multi-step Driver Onboarding**: Created 3-step signup process for drivers with vehicle and document collection
- **Enhanced Authentication**: Updated rider and driver apps to show proper welcome screens for unauthenticated users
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
