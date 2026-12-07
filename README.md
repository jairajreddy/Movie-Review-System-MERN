# Movie Review System

A full-stack movie discovery and booking application built with React, Vite, Express, and MongoDB. Users can browse movies and showtimes, book tickets, and review movies they have watched. Administrators can manage the movie catalog and show schedule.

## Features

### Moviegoers

- Create an account and sign in.
- Browse active movies; search by title, director, or cast, and filter by genre or language.
- Sort movies by rating, title, or release date.
- View movie details, ratings, reviews, and upcoming showtimes.
- Book tickets for upcoming shows and view or cancel eligible bookings.
- Submit, edit, and delete reviews. A review is allowed only after an eligible booking's show has ended; each user can review a movie once.
- View a personal dashboard and profile, including review count and reviewer level.

### Administrators

- Manage movies and schedule, update, or cancel shows.
- View users and an administration dashboard with movie, show, booking, review, and confirmed-booking totals.
- Review booking records.

The backend enforces account roles, booking availability, and review eligibility. Movie/show history is preserved by archiving movies rather than permanently deleting them when they have related records.

## Requirements

- Git
- Node.js 20 or newer (npm is included with Node.js)
- MongoDB running locally, or a MongoDB Atlas connection

## Download and install

Open PowerShell and clone the repository:

```powershell
git clone https://github.com/jairajreddy/Movie-Review-System-MERN.git
cd Movie-Review-System-MERN
```

Install dependencies separately for the backend and frontend:

```powershell
cd backend
npm install
cd ..\frontend
npm install
cd ..
```

## Configure MongoDB and the backend

Create the backend environment file from the example:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Edit `backend\.env` and set:

- `MONGO_URI` to your MongoDB connection string. The example uses a local MongoDB server at `mongodb://127.0.0.1:27017/movie-review-system`.
- `JWT_SECRET` to a long, unique random value.
- `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` for the administrator account you will seed. Use a strong password of at least 12 characters.
- For a non-default setup, `PORT` sets the API port and `FRONTEND_ORIGIN` sets the allowed frontend origin.

For MongoDB Atlas, use the connection string provided by Atlas and ensure your network and database user are configured to allow the application to connect. Keep `backend\.env` private; never commit credentials.

## Seed the initial movies and administrator

After MongoDB and `backend\.env` are ready, seed sample movies and the admin account. Run these once from the `backend` directory:

```powershell
cd backend
npm run seed:movies
npm run seed:admin
cd ..
```

The movie seed adds or updates its sample titles without clearing the catalog. The admin seed uses the `ADMIN_*` values in `backend\.env`. Re-running it resets that administrator's password to `ADMIN_PASSWORD`.

You can skip movie seeding if you want to add movies yourself through the admin interface. The admin account must be seeded to access administrator-only features.

## Run the application

Start the backend and frontend in **two separate PowerShell terminals**. In each terminal, first navigate to the repository directory you cloned.

**Terminal 1 — backend API:**

```powershell
cd backend
npm run dev
```

**Terminal 2 — frontend:**

```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser. The API listens at **http://localhost:5000** by default. The frontend's Vite development server proxies `/api` requests to the backend. The backend connects to MongoDB before it starts listening; check **http://localhost:5000/api/health** for database readiness.

For later runs, dependencies do not need to be installed again. Start both servers using the commands above.

## Tests and production build

Run each command from its project folder:

```powershell
cd backend
npm test
cd ..\frontend
npm test
npm run build
```

The frontend production build is written to `frontend\dist`.

## Frontend-specific guide

For frontend development commands, Vite configuration, and API configuration, see [frontend/README.md](frontend/README.md).
