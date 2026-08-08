# ReWear — Clothing Exchange & Swap Marketplace

A full-stack MERN application (MongoDB, Express, React + Vite, Node.js) that lets users
list clothes and swap them directly with other users instead of buying/selling.

## What's included (Phase 1 scope)

- User registration / login (JWT authentication)
- Clothing listing system (create, edit, delete, browse, filter)
- Swap request system (send, accept, reject)
- Negotiation chat between users on a swap request
- Swap value calculator (auto-estimates value from type + condition)
- Location-based filtering
- Admin panel (stats, manage users & listings)

## Project structure

```
clothing-swap-marketplace/
├── backend/     Express + MongoDB API
└── frontend/    React + Vite client
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (or a MongoDB Atlas connection string)
  - Local install: https://www.mongodb.com/docs/manual/administration/install-community/
  - Or use a free Atlas cluster: https://www.mongodb.com/cloud/atlas

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set your values:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/clothing_swap
JWT_SECRET=change_this_to_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start MongoDB locally if you haven't already (e.g. `mongod` or via your OS service),
then run the API:

```bash
npm run dev
```

The API will start on **http://localhost:5000**. Check it's alive at
`http://localhost:5000/api/health`.

### (Optional) Seed an admin account

```bash
node seedAdmin.js
```

Creates `admin@rewear.com` / `admin123` with admin access, so you can see the Admin
Panel without manually editing the database.

## 2. Frontend setup

Open a **new terminal**:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will start on **http://localhost:5173** (Vite's default dev server). It's
already configured to call the API at `http://localhost:5000/api` — change
`VITE_API_URL` in `frontend/.env` if you run the backend elsewhere.

## 3. Try it out

1. Go to http://localhost:5173
2. Click **Sign Up** and create an account
3. Click **List an Item** to create a clothing listing
4. Create a second account (use a private/incognito window) and list another item
5. From one account, open the other user's listing and click **Propose a Swap**
6. Log back in as the recipient, go to **Swap Requests → Incoming**, and **Accept**
   or **Reject** — use the **Chat** button to negotiate first

## Notes on scope

- Images are stored as URLs (paste a link to a photo) rather than file uploads —
  courier/payment integration and file storage are out of scope for Phase 1 per the
  project brief.
- The swap value calculator uses a simple type + condition formula as a starting
  point for negotiation; it's not a pricing authority.

## Tech stack

- **Frontend:** React 18, Vite, React Router, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JWT + bcrypt password hashing
