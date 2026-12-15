# StayVault Frontend

Frontend for the StayVault hotel listing app, built with React, Vite, Redux Toolkit, React Router, Axios, and Leaflet.

## Features
- Browse hotels with pagination, search by title, and min/max price filtering
- View hotel details with an interactive Leaflet location map
- Add, edit, and delete hotels with image upload and preview

## Setup
1. Install dependencies:
   npm install
2. Copy `.env.example` to `.env` and check the values:
   - `VITE_API_URL` (defaults to `/api`)
   - `VITE_BACKEND_ORIGIN` (used for `/uploads` image URLs, e.g. `http://localhost:5000`)

## Commands
- `npm run dev` - start the Vite dev server (proxies `/api` and `/uploads` to port 5000)
- `npm run lint` - run ESLint
- `npm run build` - build production files into `dist/`
