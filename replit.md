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
- **PostgreSQL Storage:** Uses PostgreSQL database for all data persistence (users, rides, drivers, payment cards, transactions). Auto-falls back to in-memory storage if DATABASE_URL not available.
- **Secure Payment Storage:** Payment card tokens encrypted at rest in PostgreSQL. All payment transactions logged with Peach references for auditing.
- **API Endpoints:** A comprehensive set of RESTful API endpoints for user management, ride creation/updates, statistics, and payment processing.
- **WebSocket Events:** Defined events for real-time interactions, including `new_ride_request`, `ride_accepted`, `driver_location_update`, and PIN verifications.

## External Dependencies
- **Google Maps Platform:**
    - Google Maps JavaScript API (for interactive maps and real-time tracking)
    - Google Places API (for address autocompletion)
- **Peach Payments:**
    - Payment processing for South Africa
    - COPYandPAY widget for PCI compliance
    - Tokenization for secure card storage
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
    - PostgreSQL (production-ready with full persistence)
    - In-memory fallback for local development
- **Shared Schemas:**
    - Drizzle
    - Zod

## Recent Changes (November 2024)
- **Peach Payments Integration - PRODUCTION READY**: Complete Peach Payments integration for South Africa. Features: secure card tokenization (no PCI data stored), saved cards with one-click payments, transaction history, COPYandPAY widget, support for major SA payment methods. PostgreSQL storage for payment data persistence. Security hardening: Zod validation on all routes, fare tampering prevention, payment amount verification against Peach responses, user consent for card saving. Requires Peach merchant credentials to activate.
- **Emergency SOS Button**: Added prominent emergency contact button (021 480 7700) in hamburger menus across HomePage, RiderPage, and DriverPage. Uses tel: link for one-tap calling with red destructive styling for high visibility.
- **GitHub/Local Development Setup**: Fixed Google Maps not working when app is downloaded from GitHub. Created comprehensive documentation with setup instructions, enhanced error messages, and extensive troubleshooting for users running outside Replit.