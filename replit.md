# ApexRide - E-Hailing Progressive Web App

## Overview
ApexRide is an E-Hailing (ride-hailing) Progressive Web App designed for the South African market. It connects riders with drivers for safe and reliable transportation across major cities. The platform aims to provide a comprehensive and user-friendly experience, offering features like real-time tracking, transparent pricing, and multiple service options including parcel delivery.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations.

## System Architecture
ApexRide is built as a Progressive Web App with a clear separation between frontend and backend.

**UI/UX Decisions:**
- **Design System:** Utilizes Tailwind CSS and Shadcn UI for a modern and responsive user interface.
- **Mobile Responsiveness:** Fully optimized for mobile devices with responsive layouts, touch-friendly controls, and a hamburger menu for navigation.
- **Real-time Maps:** Integrates Google Maps extensively for live driver tracking, pickup/drop-off location displays, and address autocompletion.
- **Fixed Pricing:** Emphasizes transparent, upfront pricing without surge charges, with a clear breakdown for any peak period surcharges.
- **Safety Features:** Includes a 4-digit Safety PIN for ride verification and an Emergency SOS button for rider safety.

**Technical Implementations:**
- **Frontend:** React, TypeScript.
- **Backend:** Express.js, handling API routes and WebSocket communication.
- **Real-time Communication:** Uses WebSockets for live updates on ride matching, status changes, and driver location.
- **Authentication:** Session-based authentication using `express-session` with role-based access control (Rider, Driver, Admin).
- **Security:** PINs are SHA-256 hashed. Admin panel has role-based protection.
- **User Onboarding:** Dedicated multi-step signup flows for riders and drivers, including document uploads and banking details for drivers.

**Feature Specifications:**
- **Ride Booking:** Riders can request rides, track drivers, and book for others.
- **Parcel Delivery:** Dedicated service option with PIN-based confirmation.
- **Driver Management:** Admin panel for driver approval, monitoring, and statistics.
- **Vehicle Types:** Five distinct vehicle classes with tiered pricing (ApexEconomy, ApexGo, ApexComfort, ApexXL, ApexPremium).
- **Peak Period Surcharge:** 25% surcharge during specified peak hours, transparently displayed.
- **Driver Commission:** Drivers receive 75% of the total fare; 25% platform fee.

**System Design Choices:**
- **Modular Structure:** Project is organized into `client`, `server`, and `shared` directories for clear separation of concerns.
- **In-memory Storage:** Currently uses `MemStorage` for data persistence, suitable for development.
- **API Endpoints:** A comprehensive set of RESTful API endpoints for user management, ride creation/updates, and statistics.
- **WebSocket Events:** Defined events for real-time interactions, including `new_ride_request`, `ride_accepted`, `driver_location_update`, and PIN verifications.

## External Dependencies
- **Google Maps Platform:**
    - Google Maps JavaScript API (for interactive maps and real-time tracking)
    - Google Places API (for address autocompletion)
- **Frontend Libraries:**
    - React
    - TypeScript
    - Tailwind CSS
    - Shadcn UI
- **Backend Libraries:**
    - Express.js
    - `ws` (WebSocket library)
    - `express-session` (for session management)
- **Data Storage:**
    - In-memory storage (MemStorage)
- **Shared Schemas:**
    - Drizzle
    - Zod