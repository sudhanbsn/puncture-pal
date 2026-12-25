# Puncture Pal — On-Demand Roadside Puncture Repair

A modern, responsive React.js web application connecting stranded vehicle owners with verified roadside puncture repair technicians.

## Assumptions

1. **Client-Side Auth & Persistence**: No backend server is configured, so authentication, accounts, saved vehicles, and live repair requests are persisted in `localStorage` via `AuthContext` and `ServiceContext`. *In production, passwords must be hashed server-side behind HTTPS with HTTP-only cookies or JWTs.*
2. **Pre-Seeded Demo Accounts**: One vehicle owner and three technicians are seeded on first load so both portals can be tested immediately.
3. **Region & Currency**: Examples use Bengaluru localities and INR (`₹`) pricing.
4. **Build Tool**: Scaffolded with Vite for fast dev startup and optimized production builds.

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Vehicle Owner** | `owner@puncturepal.demo` | `Owner@123` |
| **Technician** | `tech@puncturepal.demo` | `Tech@123` |
| **Technician #2** | `ravi@puncturepal.demo` | `Tech@123` |

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Enable full Google Maps JS SDK dual-pin markers & route lines
#    Copy .env.example to .env and paste your Google Maps JavaScript API key:
#    VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
#    (Without a key, Puncture Pal automatically uses embedded Google Maps live pins!)

# 3. Start the development server
npm run dev

# 4. Build for production
npm run build

# 5. Preview the production build locally
npm run preview
```

## Live Google Maps Tracking

- **Dual-mode `LiveLocationMap` component** (`src/components/map/LiveLocationMap/`):
  - **With `VITE_GOOGLE_MAPS_API_KEY`**: Loads the Google Maps JavaScript API with custom markers for both the Vehicle Owner (orange) and Technician (teal), a live route polyline, auto-fit bounds, and reverse geocoding.
  - **Without an API key**: Works immediately using real embedded Google Maps tiles with Owner/Technician pin toggles, live Haversine distance + ETA readouts, and direct **Open Route in Google Maps** turn-by-turn links.
- **Live Browser GPS (`useGeolocation` hook)**: Supports one-shot capture on the Request Service form and continuous live tracking (`watchPosition`) for both roles.
- **Technician Drive Simulation**: On the Technician Dashboard, click **Simulate Drive** to watch the technician's coordinates smoothly approach the stranded vehicle owner while distance and ETA update live.
- **Real-Time Cross-Tab Sync**: `AuthContext` and `ServiceContext` listen to browser `storage` events, so opening the Vehicle Owner portal in one tab and the Technician portal in another syncs live coordinates immediately.

## Project Folder Structure

```text
puncture pal/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                       # App entry (BrowserRouter + Context Providers)
    ├── App.jsx                        # Route tree & role-protected nested routes
    ├── styles/
    │   └── global.css                 # Design tokens, reset, responsive utilities
    ├── data/
    │   └── seedData.js                # Pricing config, seed accounts & repair requests
    ├── utils/
    │   ├── storage.js                 # Namespaced localStorage helpers
    │   ├── validation.js              # Pure ES6+ form validators & password strength
    │   └── formatters.js              # INR currency, dates, initials, ID generator
    ├── context/
    │   ├── AuthContext.jsx            # Auth state, role checks, profile & garage CRUD
    │   └── ServiceContext.jsx         # Shared repair request queue & toast notifications
    ├── hooks/
    │   ├── useAuth.js
    │   └── useService.js
    ├── components/
    │   ├── routing/
    │   │   └── ProtectedRoute.jsx     # Auth & role-based route guard
    │   ├── layout/
    │   │   ├── PublicLayout.jsx
    │   │   ├── Logo/                  # Brand mark (JSX + CSS)
    │   │   ├── Navbar/                # Responsive public navbar (JSX + CSS)
    │   │   └── DashboardLayout/       # Shared sidebar/topbar shell (JSX + CSS)
    │   └── ui/
    │       ├── Button/                # Reusable button variants (JSX + CSS)
    │       ├── Badge/                 # Status pills (JSX + CSS)
    │       ├── Card/                  # Card & StatCard primitives (JSX + CSS)
    │       ├── FormField/             # Accessible input/select/textarea/password field
    │       ├── Modal/                 # Accessible dialog modal (JSX + CSS)
    │       ├── StatusTracker/         # 5-stage live repair timeline (JSX + CSS)
    │       └── ToastContainer/        # Global floating notifications (JSX + CSS)
    └── pages/
        ├── NotFoundPage.jsx
        ├── landing/                   # Public landing page (JSX + CSS)
        ├── auth/
        │   ├── AuthPages.css
        │   ├── PasswordStrength.jsx
        │   ├── UserAuthPage.jsx       # Vehicle Owner Login & Sign-Up
        │   └── TechnicianAuthPage.jsx # Technician Login & Sign-Up
        ├── user/                      # Protected Vehicle Owner portal tabs
        │   ├── UserShell.jsx
        │   ├── UserTabs.css
        │   ├── UserOverviewTab.jsx
        │   ├── RequestServiceTab.jsx
        │   ├── FindTechniciansTab.jsx
        │   ├── ServiceHistoryTab.jsx
        │   └── UserProfileTab.jsx
        └── technician/                # Protected Technician portal tabs
            ├── TechnicianShell.jsx
            ├── TechTabs.css
            ├── TechDashboardTab.jsx
            ├── IncomingRequestsTab.jsx
            ├── TechEarningsTab.jsx
            ├── TechScheduleTab.jsx
            └── TechProfileTab.jsx
```

## How Authentication State Is Managed

- **`AuthContext` + `localStorage`**: `AuthProvider` maintains the user directory (`puncture_pal_users_v1`) and active session ID (`puncture_pal_session_v1`). Reloading the browser restores the active session cleanly.
- **Separate Role Verification**: Each login portal passes `expectedRole` (`"user"` or `"technician"`). Attempting to log into the Technician portal with a Vehicle Owner account triggers a clear mismatch error guiding the user to the correct portal.
- **Sanitized Session Exposure**: `passwordHash` is stripped before exposing `currentUser` or `technicians` to components.
- **`ProtectedRoute` Guard**: Unauthenticated visitors are redirected to their role's login page (preserving the original target in router `state.from`). Authenticated users visiting the opposite role's URL are safely redirected back to their own dashboard.
