# ApexRide - E-Hailing Progressive Web App

## Overview
ApexRide is an E-Hailing (ride-hailing) Progressive Web App for Cape Town, South Africa. The platform connects riders with drivers for safe, reliable transportation across major cities including Cape Town CBD, Stellenbosch, Paarl, Somerset West, and Bellville.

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

## Recent Changes
- Implemented full backend with storage, API routes, and WebSocket support
- Added authentication system with login/register
- Created real-time ride matching between riders and drivers
- Added payment method selection (cash/card)
- Fixed TypeScript errors in storage and routes
