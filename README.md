# ApexRide - E-Hailing Progressive Web App

ApexRide is a modern ride-hailing platform for South Africa, featuring real-time tracking, live maps, safety PIN verification, and seamless booking experiences for riders, drivers, and administrators.

## Features

- **Rider App**: Request rides with real-time tracking and transparent pricing
- **Driver App**: Accept ride requests, manage earnings, and track trips
- **Admin Panel**: Oversee driver management, monitor active rides, and view analytics
- **Live Maps**: Google Maps integration with real-time driver tracking
- **Address Autocomplete**: Smart location search with Google Places API
- **Safety PIN Verification**: 4-digit PIN system for rider-driver matching
- **Parcel Delivery**: Dedicated parcel service with PIN confirmation
- **Emergency SOS**: One-tap emergency contact (021 480 7700)
- **Peak Pricing**: Transparent 25% surcharge during peak hours
- **Book for Others**: Request rides for friends and family

## Prerequisites

- Node.js 18+ or Bun
- Google Maps API key with the following APIs enabled:
  - Maps JavaScript API
  - Places API

## Setup Instructions

### 1. Get a Google Maps API Key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** > **Library**
4. Enable the following APIs:
   - **Maps JavaScript API**
   - **Places API**
5. Navigate to **APIs & Services** > **Credentials**
6. Click **Create Credentials** > **API Key**
7. Copy your API key
8. (Recommended) Click **Restrict Key** and add restrictions:
   - **Application restrictions**: HTTP referrers (for production)
   - **API restrictions**: Restrict to Maps JavaScript API and Places API

### 2. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and replace the placeholder with your actual Google Maps API key:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=AIzaSy...your_actual_key_here
   ```

3. **Important**: After editing `.env`, restart the development server for changes to take effect

**Note**: Without a valid `VITE_GOOGLE_MAPS_API_KEY`, maps will not load and address autocomplete will not work. The app will display fallback messages.

### 3. Install Dependencies

Using npm:
```bash
npm install
```

Or using Bun:
```bash
bun install
```

### 4. Run the Application

```bash
npm run dev
```

The application will start on `http://localhost:5000`

## Default Admin Credentials

**⚠️ IMPORTANT: Change these credentials after first login!**

- Email: `admin@apexride.co.za`
- Password: `admin123`

## Project Structure

```
apexride/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Main application pages
│   │   ├── components/ # Reusable UI components
│   │   └── lib/        # Utilities and helpers
├── server/              # Express backend
│   ├── routes.ts       # API endpoints and WebSocket
│   └── storage.ts      # In-memory data storage
├── shared/              # Shared types and schemas
└── .env                # Environment variables (create from .env.example)
```

## Available Routes

- `/` - Landing page
- `/rider` - Rider booking interface
- `/rider/signup` - Rider registration
- `/driver` - Driver dashboard
- `/driver/signup` - Driver application (multi-step)
- `/admin` - Admin panel (requires admin role)
- `/login` - Universal login page

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, WebSocket (ws)
- **Maps**: Google Maps JavaScript API, Places API
- **Storage**: In-memory (MemStorage) - ready for PostgreSQL migration
- **Validation**: Zod schemas with Drizzle ORM types

## WebSocket Events

The application uses WebSocket for real-time updates:

- `new_ride_request` - Notifies drivers of new rides
- `ride_accepted` - Notifies rider when driver accepts (includes safety PIN)
- `ride_updated` - Status updates for ongoing rides
- `driver_location_update` - Real-time driver position
- `safety_pin_verified` - Confirms PIN verification
- `parcel_delivered` - Confirms parcel delivery

## Service Areas

ApexRide operates in major South African cities:
- Johannesburg
- Pretoria
- Durban
- Cape Town
- Port Elizabeth (Gqeberha)
- Bloemfontein

## Vehicle Types & Pricing

| Vehicle Type | Base Fare | Passengers |
|-------------|-----------|------------|
| ApexEconomy | R35 | 1-4 |
| ApexGo | R45 | 1-4 |
| ApexComfort | R60 | 1-4 |
| ApexXL | R75 | 1-6 |
| ApexPremium | R95 | 1-4 |

**Peak Hours**: Monday-Friday, 7-9am & 5-7pm (25% surcharge)

## Troubleshooting

### Maps not loading

If maps are not loading, check:

1. **API Key Configuration**:
   - Verify your `.env` file has `VITE_GOOGLE_MAPS_API_KEY` set to your actual API key
   - Ensure the API key is valid and not a placeholder like `your_google_maps_api_key_here`
   - **Restart the dev server** after editing `.env` (`Ctrl+C` then `npm run dev`)

2. **APIs Enabled**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/apis/library)
   - Confirm both **Maps JavaScript API** and **Places API** show as "Enabled"
   - If not enabled, click each API and click "Enable"

3. **Billing Account** (Required):
   - Google Maps APIs require a billing account, even though they have a generous free tier
   - Go to [Billing](https://console.cloud.google.com/billing) in Google Cloud Console
   - Set up billing if you see "This project has no billing account"
   - Free tier includes: $200 monthly credit, 28,000 map loads/month

4. **Browser Console Errors**:
   - Open browser dev tools (F12) and check the Console tab
   - Common errors and solutions:
     
     **Error**: `Google Maps API key not found`
     - Solution: Add `VITE_GOOGLE_MAPS_API_KEY` to your `.env` file and restart server
     
     **Error**: `Failed to load Google Maps script` or `InvalidKeyMapError`
     - Solution: Check that your API key is correct and has Maps JavaScript API enabled
     
     **Error**: `ApiNotActivatedMapError`
     - Solution: Enable Maps JavaScript API and Places API in Google Cloud Console
     
     **Error**: `BillingNotEnabledMapError`
     - Solution: Set up a billing account in Google Cloud Console

5. **API Key Restrictions**:
   - If you added HTTP referrer restrictions, make sure `localhost:5000` is allowed
   - For development, you can temporarily remove restrictions
   - Go to Credentials > Edit API Key > Application restrictions > None

### WebSocket connection issues

If you see "Connecting..." status:
- The WebSocket server runs on the same port as the HTTP server
- Check that port 5000 is not blocked by firewall
- Ensure NODE_ENV is set correctly

## Peach Payments Integration

ApexRide includes Peach Payments integration for secure card payments in South Africa.

### Getting Peach Payments Credentials

1. **Contact Peach Payments**:
   - Email: [email protected]
   - Website: https://www.peachpayments.com/

2. **Complete Merchant Application**:
   - Bank approval takes 2-4 weeks
   - You'll receive both TEST and LIVE credentials

3. **Get Your Credentials**:
   - Entity ID
   - Access Token (Bearer token for API)

### Configure Peach Payments

Add these to your `.env` file:

```env
# Peach Payments Configuration
PEACH_ENTITY_ID=your_entity_id_here
PEACH_ACCESS_TOKEN=your_access_token_here
PEACH_TEST_MODE=true  # Set to false for production
```

### Payment Features

- **Secure Card Storage**: Uses tokenization (no sensitive card data stored)
- **One-Click Payments**: Save cards for faster future bookings
- **COPYandPAY Widget**: PCI-compliant payment form
- **Support Methods**: Credit/debit cards, Pay by Bank, Capitec Pay, EFTsecure
- **Real-time Verification**: Instant payment confirmation
- **Transaction History**: View all payment transactions

### Payment Flow

1. **First Payment**: Rider enters card details via secure Peach widget
2. **Card Tokenization**: Peach returns a payment key (token)
3. **Card Storage**: Token saved for future use (optional)
4. **Future Payments**: Charge saved cards with one click
5. **Transaction Records**: All payments logged with Peach references

### Testing

Peach Payments provides test credentials and test cards:
- Use TEST credentials to integrate and test
- Switch to LIVE credentials for production
- Test cards available in Peach documentation

**Note**: Card details never touch your server - handled entirely by Peach's secure system.

## Storage and Database

ApexRide uses **PostgreSQL for data persistence** when DATABASE_URL is available (automatically set on Replit). Payment cards, transactions, and all application data are stored securely in the database.

The application automatically uses:
- **PostgreSQL (DbStorage)** when DATABASE_URL environment variable is set
- **In-memory storage (MemStorage)** as fallback for local development without database

**Payment data security:**
- Payment card tokens stored with encryption at rest (PostgreSQL)
- No sensitive PCI data stored (only Peach payment keys)
- Transaction history persisted for auditing

## Production Deployment

For production use, you should:

1. **Implement password hashing**: Use bcrypt for user passwords
2. **Change admin credentials**: Update default admin email/password (env vars)
3. **Set secure SESSION_SECRET**: Use a strong random string
4. **Configure Peach Payments**: Get production credentials from Peach
5. **Switch to LIVE Peach credentials**: Update PEACH_TEST_MODE=false
6. **Restrict Google Maps API**: Add HTTP referrer restrictions
7. **Enable HTTPS**: Configure SSL/TLS certificates (required for payments)
8. **Mask sensitive data**: Implement server-side masking for banking info
9. **Monitor database**: Set up backups and monitoring for PostgreSQL

## License

Proprietary - All rights reserved

## Support

For emergency assistance while using the app, tap the SOS button to call 021 480 7700.
