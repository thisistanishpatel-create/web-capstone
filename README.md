# ✈ TravelMate – Tour Package Booking (MERN)

Agencies tour packages publish karti hain; travellers unhe browse, book aur review karte hain.

**Stack:** express, mongoose, dotenv, bcrypt, jsonwebtoken (backend) · react, react-router-dom, Fetch API, Context API (frontend, Vite)

## Quick start

Requirement: Node 18+ aur MongoDB (local ya Atlas).

```bash
# 1) Backend
cd backend
npm install
# .env already included (MONGO_URI=mongodb://127.0.0.1:27017/travelmate). Atlas use karna ho to edit karein.
npm run seed        # demo data (optional but recommended)
npm run dev         # http://localhost:5000

# 2) Frontend (naye terminal mein)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

Vite dev server `/api` ko `localhost:5000` par proxy karta hai, isliye extra config nahi chahiye.
Production mein `frontend/.env` mein `VITE_API_URL=https://your-api.com/api` set karein.

## Demo logins (after `npm run seed`)

| Role      | Email                     | Password   |
|-----------|---------------------------|------------|
| Admin     | admin@travelmate.com      | admin123   |
| Agency    | agency1@travelmate.com    | agency123  |
| Agency    | agency2@travelmate.com    | agency123  |
| Traveller | traveller1@travelmate.com | travel123  |
| Traveller | traveller2@travelmate.com | travel123  |

## Features → kahan implement hai

| Feature | Location |
|---|---|
| Roles (traveller / agency / admin) | `middleware/auth.js` (`protect`, `authorize`), frontend `ProtectedRoute` |
| Package CRUD (itinerary, price, dates, seat limit) | `controllers/packageController.js`, `pages/PackageForm.jsx` |
| Search: destination, duration, budget (+ sort, pagination) | `packageController.list`, `pages/Home.jsx` |
| Booking + seat validation | `bookingController.create` – atomic `findOneAndUpdate` with `$expr` (race-condition safe) |
| Cancellation (seats wapas release) | `bookingController.cancel` |
| Reviews + average rating via aggregation | `reviewController`, `$lookup/$avg` in `packageController.list/getOne` |
| Agency dashboard (bookings & revenue) | `agencyController.dashboard` (`$group` aggregation), `pages/AgencyDashboard.jsx` |
| Admin panel (stats, users, packages) | `adminController`, `pages/AdminPanel.jsx` |

## Business rules

- Admin self-register nahi kar sakta (seed se banta hai). Register sirf traveller/agency.
- Seats limit se zyada booking reject (HTTP 409). Cancel karne par seats release hoti hain; double-cancel safe hai.
- Tour start hone ke baad booking/cancellation block.
- Review sirf wahi traveller de sakta hai jiski us package par active booking ho; ek user = ek review (dobara submit = update).
- Active bookings wale package ko delete karne par wo deactivate hota hai (history safe rehti hai).
- Duration start/end date se auto-calculate hoti hai.

## API reference

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | logged in |
| GET | `/api/packages?destination=&minDuration=&maxDuration=&minPrice=&maxPrice=&sort=date\|price_asc\|price_desc\|rating&page=&limit=` | public |
| GET | `/api/packages/:id` | public |
| GET | `/api/packages/mine` | agency |
| POST / PUT / DELETE | `/api/packages`, `/api/packages/:id` | agency (owner) / admin |
| GET / POST | `/api/packages/:id/reviews` | public / traveller |
| DELETE | `/api/reviews/:id` | owner / admin |
| POST | `/api/bookings` `{packageId, seats}` | traveller |
| GET | `/api/bookings/mine` | traveller |
| PATCH | `/api/bookings/:id/cancel` | traveller (owner) / admin |
| GET | `/api/agency/dashboard` | agency |
| GET | `/api/admin/stats`, `/users`, `/packages` · DELETE `/api/admin/users/:id` | admin |

## Folder structure

```
travelmate/
├── backend/   server.js, seed.js, config/, models/, middleware/, controllers/, routes/
└── frontend/  src/{api.js, context/, components/, pages/}
```

> Production se pehle `backend/.env` mein `JWT_SECRET` zaroor badlein.
