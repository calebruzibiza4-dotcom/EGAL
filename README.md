# EqualSupport Migration

This workspace now includes a React frontend and a Node.js/Express backend for the EqualSupport application.

## Frontend
- Directory: `client`
- Technology: React + Vite
- Run locally:
  - `cd client`
  - `npm install`
  - `npm run dev`

## Backend
- Directory: `server`
- Technology: Node.js + Express + PostgreSQL
- Run locally:
  - `cd server`
  - `npm install`
  - copy `.env.example` to `.env` and configure PostgreSQL credentials
  - `npm run dev`

## Database
- PostgreSQL schema: `database/schema-postgres.sql`
- The schema includes `admins`, `reports`, `resources`, and audit tables.

## Notes
- The frontend is configured to target `http://localhost:4000/api` by default.
- The admin login flow stores a JWT in `localStorage` for protected requests.
