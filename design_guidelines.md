# ApexRide E-Hailing PWA - Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from industry leaders Uber, Bolt, and Grab, adapted for the South African market. Focus on trust, efficiency, and mobile-first experience with clean, modern aesthetics that work seamlessly across rider, driver, and admin interfaces.

**Key Principles**:
- Trust and safety through clean, professional design
- Efficiency-focused interactions for quick ride booking
- Real-time information displayed prominently
- Accessibility for diverse Cape Town user base

---

## Core Design Elements

### A. Color Palette

**Primary Brand Colors**:
- Primary: 220 85% 45% (Confident blue - trust and reliability)
- Primary Dark: 220 85% 35% (For dark mode)
- Accent: 145 65% 45% (Cape Town green - success states, available drivers)
- Warning: 35 90% 55% (Ride alerts, pricing highlights)
- Danger: 0 75% 55% (Cancellations, emergencies)

**Interface Colors**:
- Background Light: 210 20% 98%
- Background Dark: 220 25% 8%
- Surface Light: 0 0% 100%
- Surface Dark: 220 20% 12%
- Text Light: 220 15% 20%
- Text Dark: 210 15% 95%

**Status Colors**:
- Available/Active: 145 65% 45% (Green)
- En Route: 220 85% 45% (Blue)
- Waiting: 35 90% 55% (Orange)
- Offline/Unavailable: 0 0% 60% (Gray)

### B. Typography

**Font Families**:
- Primary: 'Inter' from Google Fonts - Clean, modern, excellent readability
- Headings: 'Inter' 600-700 weight
- Body: 'Inter' 400-500 weight
- Numbers/Prices: 'Inter' 500-600 weight (tabular numbers)

**Type Scale**:
- Hero/Display: text-4xl to text-6xl (40-60px), font-semibold
- Page Titles: text-2xl to text-3xl (24-30px), font-semibold
- Section Headers: text-xl (20px), font-semibold
- Body Large: text-lg (18px), font-normal
- Body: text-base (16px), font-normal
- Small/Meta: text-sm (14px), font-normal
- Tiny/Labels: text-xs (12px), font-medium

### C. Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm.
- Micro spacing (within components): p-2, p-4, gap-2
- Component padding: p-4, p-6, p-8
- Section spacing: py-8, py-12, py-16, py-20
- Large gaps: gap-8, gap-12, gap-16

**Grid System**:
- Mobile: Single column, full width with px-4 padding
- Tablet (md:): 2-column layouts, max-w-4xl containers
- Desktop (lg:): Multi-column (2-4 cols), max-w-7xl containers
- Map views: Split-screen on desktop (map + booking panel)

### D. Component Library

**Rider Interface Components**:

1. **Home/Booking Screen**:
   - Full-screen map with Cape Town centered
   - Bottom sheet overlay (rounded-t-3xl) for booking controls
   - Pickup/Dropoff input fields with location icons
   - Floating "Where to?" button (before selection)
   - Ride type selector cards (ApexGo, ApexXL, ApexComfort)
   - Price estimate display (large, bold numbers)
   - "Request Ride" primary CTA button

2. **Active Ride Screen**:
   - Map showing driver location + route
   - Driver card: Photo, name, rating, car details, license plate
   - Live ETA countdown (prominent, updating)
   - Trip progress timeline (Pickup → En Route → Dropoff)
   - Contact buttons (Call, Message) with icons
   - Emergency/Help button (always accessible)

3. **Ride History**:
   - Card-based list with date, route, price, rating
   - Filter options (Date range, ride type)
   - Receipt download option

**Driver Interface Components**:

1. **Dashboard**:
   - Online/Offline toggle (prominent, green when active)
   - Earnings summary card (Today, This Week, Total)
   - Active ride count
   - Map showing nearby ride requests
   - Accept/Decline ride cards with passenger details

2. **Active Trip View**:
   - Navigation map with turn-by-turn
   - Passenger info card
   - Trip stages: "Navigate to Pickup" → "Pick Up Passenger" → "Navigate to Dropoff" → "Complete Trip"
   - Swipe-to-confirm actions for each stage
   - Trip timer and expected fare

3. **Earnings Screen**:
   - Daily/Weekly breakdown charts
   - Trip list with fares
   - Withdrawal/Payout options

**Admin Panel Components**:

1. **Dashboard**:
   - Real-time stats cards (Active Rides, Online Drivers, Today's Revenue, Total Users)
   - Live map with all active rides and drivers
   - Recent activity feed
   - Quick action buttons

2. **Driver Management**:
   - Data table with search/filter
   - Driver status badges (Pending, Active, Suspended)
   - Approval workflow cards with driver documents
   - Detailed driver profile views

3. **Ride Monitoring**:
   - Real-time ride list with status
   - Ride detail modals
   - Map view toggle

4. **Analytics**:
   - Charts for trips, revenue, driver performance
   - Date range selectors
   - Export functionality

**Core UI Elements**:
- Buttons: rounded-lg, py-3, px-6, font-medium, shadow-sm
  - Primary: bg-primary text-white
  - Secondary: bg-surface border-2 border-primary text-primary
  - Danger: bg-danger text-white
- Input fields: rounded-lg, border-2, py-3, px-4, focus:border-primary
- Cards: rounded-xl, shadow-md, p-6, border border-gray-200 (light mode)
- Bottom sheets: rounded-t-3xl, shadow-2xl
- Status badges: rounded-full, px-3, py-1, text-xs, font-semibold

### E. Imagery

**Required Images**:

1. **Marketing/Onboarding**:
   - Hero image: Modern car in Cape Town (Table Mountain background) - Professional photography
   - Driver onboarding: Friendly driver with smartphone and car
   - Safety features: Secure payment, verified drivers imagery

2. **App Interface**:
   - Driver profile photos (circular avatars)
   - Car type illustrations (sedan, SUV, comfort vehicles)
   - Cape Town landmarks for location recognition
   - Payment method icons (credit card, digital wallets)

3. **Admin Panel**:
   - Default avatar placeholders
   - Status indicator icons

**Image Treatment**:
- Hero images: Full-bleed with gradient overlay (rgba from primary color)
- Profile photos: Circular crop, border-2 border-white shadow
- Car illustrations: Clean, minimal line art or realistic renders
- Icons: Heroicons via CDN

---

## Interface-Specific Guidelines

**Rider App**: 
- Map-first design with overlay controls
- Large touch targets (min 44px height)
- Price transparency (show estimate before booking)
- Real-time feedback at every step

**Driver App**:
- Quick access to earnings
- Clear accept/decline flows
- Navigation-optimized (large buttons, minimal distractions)
- Status indicators always visible

**Admin Panel**:
- Data-dense tables with good spacing
- Dashboard at-a-glance metrics
- Filtering and search prominence
- Action confirmations for critical operations

---

## Accessibility & Dark Mode

- Maintain WCAG AA contrast ratios (4.5:1 minimum)
- Dark mode: True dark backgrounds (not gray), adjusted map styles
- Focus states: 2px outline with primary color
- Screen reader labels on all interactive elements
- Touch targets minimum 44x44px on mobile

---

This design creates a trustworthy, efficient E-hailing experience tailored for Cape Town users while maintaining professional standards across rider, driver, and admin interfaces.