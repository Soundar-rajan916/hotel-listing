# Hotel Listing

A full-stack hotel directory and management web application built with React, Redux Toolkit, Express, and PostgreSQL. Users can browse, search, filter by price, paginate, view interactive Leaflet maps, and create, edit, or delete hotel listings with image uploads.

## Tech Stack

- **Frontend**: React 19, Vite 8, Redux Toolkit, React Router v7, Axios, Leaflet / React-Leaflet, `react-helmet-async`
- **Backend**: Node.js, Express 5, PostgreSQL (`pg`), Multer, `dotenv`

## Project Structure

```text
Hotel-Booking/
├── backend/
│   ├── config/             # PostgreSQL pool (db.js) and table init (initDb.js)
│   ├── middleware/         # Multer image upload config (upload.js)
│   ├── models/             # PostgreSQL queries (hotel.js)
│   ├── routes/             # Express API routes (/api/hotels)
│   ├── uploads/            # Uploaded hotel images
│   ├── Dockerfile
│   ├── index.js            # Express server entrypoint
│   └── seed.js             # Seeds 50 sample hotels
├── frontend/
│   ├── src/
│   │   ├── app/            # Redux store
│   │   ├── components/     # Navbar, HotelCard, HotelForm, SearchBar, PriceFilter, Pagination, ConfirmDelete, SuccessPopup, Loading
│   │   ├── features/hotels/# hotelSlice (thunks, reducers, error extraction)
│   │   ├── hooks/          # useDebounce
│   │   ├── pages/          # HotelList, HotelDetails, AddHotel, EditHotel, NotFound
│   │   ├── services/       # hotelApi (Axios client and image URL helpers)
│   │   ├── App.jsx
│   │   ├── constants.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## Local Setup

### 1. Environment Variables

**Backend (`backend/.env`):**
- `PORT` - Server port (e.g. `5000` to match the Vite proxy)
- `DB_HOST` - PostgreSQL host (e.g. `localhost`)
- `DB_PORT` - PostgreSQL port (`5432`)
- `DB_USER` - PostgreSQL username
- `DB_PASSWORD` - PostgreSQL password
- `DB_NAME` - PostgreSQL database name

**Frontend (`frontend/.env`):**
- `VITE_API_URL` - API base URL (default: `/api`)
- `VITE_BACKEND_ORIGIN` - Backend origin for `/uploads` images (e.g. `http://localhost:5000`)

### 2. Run Backend
```bash
cd backend
npm install
npm run seed      # Optional: seed 50 sample hotels (or "node seed.js --reset" to clear first)
npm run dev       # Starts backend with nodemon
```

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173
```

### 4. Lint & Build (Frontend)
```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

---

## Deployed Website

- **Live URL**: `http://15.188.230.43` 
- **Architecture**:
  - **EC2 (Ubuntu)** running Docker Compose (`frontend` Nginx container on port `80` + `backend` Node.js container on port `5000`).
  - **Amazon RDS (PostgreSQL)** connected via `DB_HOST` and `DB_SSL=true`.
  - Uploaded images stored in the Docker `uploads_data` volume (`/app/uploads`).
- **Deploy / Update Commands on EC2**:
  ```bash
  docker compose up -d --no-deps --build backend frontend
  docker compose exec backend node seed.js --reset
  ```
