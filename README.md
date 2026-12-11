# TrainBuddy

**Find and connect with verified fellow passengers traveling on the same Indian Railways train, route, and date.**

[Live App](https://trainbuddy.onrender.com)

---

## Why TrainBuddy?

Long-distance train journeys are safer, easier, and more enjoyable with company. TrainBuddy bridges live Indian Railways train search with a lightweight travel social network—letting passengers check train schedules and coach availability, list themselves on their upcoming train, discover co-travelers on the same route, and chat in real time before boarding.

---

## User Guide

### What You Can Do

- **Live Train Search & Class Availability** — Search Indian Railways routes with instant city/station autocomplete, view departure/arrival times, durations, fares, and live class availability (`1A`, `2A`, `3A`, `SL`, etc.).
- **One-Tap Trip Listing** — Select your coach class on any train card and list yourself so co-passengers searching the same route and date can find you. Unlist anytime from the train card or your Dashboard.
- **Buddy Discovery** — Switch between **Trains** and **Buddies** for the same route and date to see travelers with matching journeys, along with their profession, bio, train number, and coach class.
- **Connections & Requests** — Send, cancel, accept, or decline buddy requests from search results, user profiles, the notification bell, or your Dashboard.
- **Real-Time Messaging** — Chat with connected buddies in real time with persistent message history, read receipts, and online/last-seen presence.
- **Phone-First Experience** — Designed for travelers on mobile with a bottom navigation tab bar, slide-up bottom-sheet modals, touch-friendly controls, full-screen `100dvh` chat, and sticky Trains/Buddies switching.

### Typical User Flow

1. **Search a route** on the home page using station autocomplete (or pick a popular corridor like `NDLS → MMCT`) and choose your travel date.
2. **Browse trains & list your trip** by tapping your coach class (e.g., `3A`) and clicking **List Yourself**.
3. **Discover travel buddies** heading on the same route and date, inspect their profiles, and send a **Connect** invite.
4. **Accept requests & chat** once connected—coordinate boarding gates, coach seats, and journey plans in real time.
5. **Manage everything in Dashboard** — edit your profile, view or unlist your active trip, respond to pending requests, and jump straight into chats with friends.

---

## Technical Overview

### Architecture

```mermaid
flowchart LR
    Client["React + Vite SPA\n(Tailwind CSS, React Router, Axios)"]
    API["Express.js REST API\n(JWT Auth, Route Controllers)"]
    WS["Socket.IO Server\n(Real-Time Chat & Presence)"]
    DB[("MongoDB\n(Users, Requests, Messages)")]
    Stations["Local Station Index\n(railway_stations.json)"]
    TrainAPI["ConfirmTkt Trains API\n(Schedules, Fares, Availability)"]

    Client -- "HTTPS / JSON (Bearer JWT)" --> API
    Client -- "WebSocket" --> WS
    API --> DB
    WS --> DB
    API --> Stations
    API --> TrainAPI
```

In **development**, the Vite dev server (`:5173`) communicates with the Express/Socket.IO backend (`:4000`). In **production** (`NODE_ENV=production`), the Express server serves the compiled `frontend/dist` bundle directly and handles SPA fallback routing alongside `/api/*` and WebSocket traffic.

### Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS 3, Framer Motion, Axios |
| **Backend** | Node.js, Express 4, express-async-handler |
| **Database** | MongoDB, Mongoose 7 |
| **Real-Time** | Socket.IO 4 (client & server) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`) |
| **Railway Data** | In-memory indexed `railway_stations.json` + ConfirmTkt live train search API |

### Data Models

| Model | Key Fields |
| --- | --- |
| **User** | `username`, `email`, `password` (hashed), `name`, `age`, `profession`, `bio` (max 200 chars), `profileCompleted`, `travelStatus` (`boardingStation`, `destinationStation`, `travelDate`, `trainNumber`, `trainName`, `preferredClass`, `isActive`), `friends[]`, `online`, `lastSeen` |
| **FriendRequest** | `sender` (User ref), `receiver` (User ref), `status` (`pending` \| `accepted` \| `rejected`), `createdAt` |
| **Message** | `sender` (User ref), `receiver` (User ref), `content`, `timestamp`, `read` |

---

## API Reference

Protected routes require an `Authorization: Bearer <token>` header.

### Users & Authentication (`/api/users`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Register a new user account |
| `POST` | `/api/users/login` | Public | Authenticate and receive a JWT |
| `POST` | `/api/users/logout` | Public | Mark user offline and update `lastSeen` |
| `GET` | `/api/users/me` | Protected | Fetch authenticated user's profile & travel status |
| `PUT` | `/api/users/profile` | Protected | Update profile details (`name`, `age`, `profession`, `bio`) |
| `PUT` | `/api/users/travel-status` | Protected | List or unlist an active train journey |
| `GET` | `/api/users/profile/:id` | Protected | Fetch another traveler's public profile |
| `GET` | `/api/users/friends` | Protected | Get populated friends list with online status |
| `GET` | `/api/users/travel-buddies` | Protected | Find active travelers matching route & date |

### Trains & Stations (`/api/trains`, `/api/stations`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/trains?from=&to=&train_date=` | Public | Search live trains, fares, and class availability |
| `GET` | `/api/stations/suggestions?city=` | Public | Autocomplete stations grouped by city |
| `GET` | `/api/stations/cities` | Public | List all indexed cities |
| `GET` | `/api/stations/city/:cityKey` | Public | Get all stations in a city |
| `GET` | `/api/stations/station/:stationCode` | Public | Look up station details by code (e.g., `NDLS`) |
| `GET` | `/api/stations/city-by-station/:stationCode` | Public | Look up parent city by station code |
| `GET` | `/api/stations/health` | Public | Health check for loaded railway station dataset |

### Friend Requests (`/api/friends`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/friends/request` | Protected | Send a buddy request to `receiverId` |
| `GET` | `/api/friends/requests` | Protected | Get incoming and outgoing buddy requests |
| `POST` | `/api/friends/respond` | Protected | Accept or reject a request (`requestId`, `status`) |
| `GET` | `/api/friends/list` | Protected | Get current user's friends list |
| `DELETE` | `/api/friends/remove` | Protected | Remove a friend (`friendId`) |

### Messaging (`/api/messages` & Socket.IO)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/messages/:userId` | Protected | Fetch conversation history with a user |
| `POST` | `/api/messages/send` | Protected | Send a message over HTTP (fallback to Socket.IO) |
| `PUT` | `/api/messages/:userId/read` | Protected | Mark incoming messages from a user as read |

**Socket.IO Events:**

- **Client → Server:** `joinChat(userId)`, `sendMessage({ sender, receiver, content })`
- **Server → Client:** `receiveMessage(message)`, `messageSent(message)`, `messageError(error)`, `userOnline(userId)`, `userOffline(userId)`

---

## Project Structure

```text
BuddyOnTrain/
├── package.json                      # Root scripts & backend dependencies
├── backend/
│   ├── index.js                      # Express + Socket.IO entry point
│   ├── assets/railway_stations.json  # Indexed Indian Railways station data
│   ├── config/db.js                  # MongoDB connection setup
│   ├── controllers/                  # Business logic (trains, stations, users, friends, messages)
│   ├── middleware/authMiddleware.js  # JWT verification middleware
│   ├── models/                       # Mongoose schemas (User, FriendRequest, Message)
│   ├── routes/                       # Express route definitions
│   └── utils/railwayStations.js      # Startup loader & station search helpers
└── frontend/
    ├── index.html                    # Viewport, PWA & font metadata
    ├── vite.config.js                # Vite configuration
    ├── tailwind.config.js            # Design tokens & hover-capability config
    └── src/
        ├── App.jsx                   # Route definitions
        ├── index.css                 # Tailwind layers, mobile safe-area & sheet animations
        ├── context/Context.jsx       # Global train & buddy search state
        ├── utils/                    # Axios instance, formatters, error helpers, media query hook
        ├── components/
        │   ├── ui/                   # Design system primitives (Button, Input, Modal, Card, Avatar, etc.)
        │   ├── layout/               # AppLayout, AuthLayout, Navbar + mobile bottom tab bar
        │   ├── train-search/         # SearchForm, StationInput, TrainList, TrainCard, ClassInfo
        │   ├── buddy-system/         # BuddySystemContainer, Suggestions, Suggested
        │   ├── common/               # ViewSwitcher, ContentDivider
        │   └── routing/              # ProtectedRoute
        └── pages/                    # Home, Results, Login, ProfileSetup, Dashboard, FriendsPage, UserProfile, ChatPage, NotFound
```

---

## Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- A **MongoDB** instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd BuddyOnTrain
npm install
npm install --prefix frontend
```

### 2. Environment Configuration

Create a `.env` file in the project root:

```env
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
PORT=4000
NODE_ENV=development
```

Frontend API targets are configured per Vite mode in:
- `frontend/.env.development` (defaults to `http://localhost:4000`)
- `frontend/.env.production` (defaults to same-origin / production URL)

### 3. Run in Development

Start the backend and frontend in two terminals:

```bash
# Terminal 1 — Backend API & Socket.IO (http://localhost:4000)
npm run dev

# Terminal 2 — Frontend Vite dev server (http://localhost:5173)
npm run dev --prefix frontend
```

### 4. Build & Run in Production

```bash
npm run build
NODE_ENV=production npm start
```

`npm run build` installs dependencies and compiles the frontend into `frontend/dist`, which Express serves automatically when `NODE_ENV=production`.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to your branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

ISC License — see [package.json](./package.json) for details.
