# Aniyor Yatra OS

Aniyor Yatra OS is a mobile-first platform for planning and operating group yatras. It brings trip discovery, itinerary planning, participant coordination, travel logistics, and yatra administration into one application.

## What it does

- Discover yatras and places, and view a traveler's yatras.
- Create, publish, and join yatras using an invitation link.
- Plan multi-day itineraries, add and edit stops, and generate itinerary drafts with AI.
- Coordinate participants and yatra operations in a shared workspace.
- Manage yatra policies, transport, accommodation, room assignments, and payment records.
- Sign in with an OTP-based authentication flow.
- Search for places and display map content using Ola Maps.

## Project structure

```text
.
├── aniyor-yatra-os/   # Expo / React Native application
└── backend/           # Express API and PostgreSQL schema/migrations
```

### Frontend

The client is built with Expo, React Native, TypeScript, and React Native Web. Application screens, navigation, shared UI components, and API services are under `aniyor-yatra-os/src/`. Expo configuration and app assets are in `aniyor-yatra-os/app.json` and `aniyor-yatra-os/assets/`.

### Backend

The API is a Node.js and Express service. It provides authentication, user onboarding, yatra management, itinerary and logistics operations, and authenticated cover-image uploads. PostgreSQL access is configured for Neon. Database setup files are in `backend/schema.sql` and `backend/migrations/`.

## Technology

- **Client:** Expo SDK 58, React Native, TypeScript, React Native Web
- **API:** Node.js, Express
- **Database:** PostgreSQL (Neon)
- **Integrations:** Twilio Verify (OTP), Google Gemini (AI itinerary generation), Cloudinary (image uploads), and Ola Maps (place search and maps)

## Getting started

Install a current Node.js version compatible with the project's Expo SDK. Install the frontend and backend dependencies separately:

```sh
cd aniyor-yatra-os
npm install
```

```sh
cd backend
npm install
```

### Configure environment variables

Create `aniyor-yatra-os/.env` using `aniyor-yatra-os/.env.example` as a template. Set:

- `EXPO_PUBLIC_OLA_MAPS_API_KEY` for Ola Maps.
- `EXPO_PUBLIC_OLA_MAPS_ORIGIN` to the origin permitted for the map WebView.

`EXPO_PUBLIC_` values are included in the client bundle, so treat the Ola Maps key as public and restrict it in the Ola Maps developer portal.

Create `backend/.env` with the server-side settings:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `TWILIO_ACCOUNT_SID` | Twilio account for OTP verification |
| `TWILIO_AUTH_TOKEN` | Twilio authentication token |
| `TWILIO_VERIFY_SERVICE_SID` | Twilio Verify service |
| `GEMINI_API_KEY` | Enables AI itinerary generation |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary image storage |
| `CLOUDINARY_API_KEY` | Cloudinary server-side API key |
| `CLOUDINARY_API_SECRET` | Cloudinary server-side API secret |

`PORT` is optional and defaults to `8000`. `APP_FRONTEND_URL` can be set to configure the allowed CORS origin and the base URL used for yatra invitation links. Keep server secrets out of the frontend and never commit `.env` files.

### Prepare the database

Configure `DATABASE_URL` for your PostgreSQL database. Review and apply `backend/schema.sql` and the numbered SQL files in `backend/migrations/` as appropriate for that database's current schema.

### Run locally

Start the API from the `backend` directory:

```sh
npm start
```

The health endpoint is available at `http://localhost:8000/health`.

Start the Expo development server from `aniyor-yatra-os`:

```sh
npm start
```

The frontend API client currently uses `http://localhost:8000/api` in `aniyor-yatra-os/src/services/api.ts`. For a physical device or a deployed API, update that base URL to an address reachable from the client.

Available frontend scripts:

```sh
npm run android
npm run ios
npm run web
```

## Tests

Backend tests use Node's built-in test runner. Run them from `backend/`:

```sh
node --test
```

## API overview

- `/health` — service health check
- `/api/auth` — send and verify OTPs
- `/api/users` — current user and onboarding
- `/api/yatras` — create, publish, join, and manage yatras, itineraries, policies, and logistics
- `/api/uploads` — authenticated yatra cover-image uploads

## Security notes

- Keep `.env` files and server credentials private; `.env.example` files are safe templates.
- Restrict the Ola Maps client key to the intended origins.
- Cloudinary, Twilio, Gemini, database, and JWT credentials belong only in the backend environment.
- Configure production CORS and the frontend API URL before deployment.
