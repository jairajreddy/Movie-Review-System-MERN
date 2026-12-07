# Frontend

The frontend is a React application powered by Vite. The full project setup—including cloning the repository, configuring MongoDB, seeding data, and starting both servers—is documented in the [project README](../README.md).

## Run locally

Install dependencies once:

```powershell
npm install
```

Start the Vite development server from the `frontend` directory:

```powershell
npm run dev
```

Open **http://localhost:5173**. The backend must also be running. By default, Vite forwards requests under `/api` to **http://localhost:5000**.

## Configure the API URL

The default API base URL is `/api`, which uses the Vite development proxy. To use a different backend URL, create `frontend\.env` and set `VITE_API_BASE_URL`, including `/api` in the URL. For example:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables. If the backend is hosted on another origin, configure its `FRONTEND_ORIGIN` value in `backend\.env` to match the frontend origin.

## Frontend commands

Run these commands from the `frontend` directory:

```powershell
npm run dev
npm test
npm run build
npm run preview
```

- `npm run dev` starts the development server.
- `npm test` runs the frontend tests once.
- `npm run build` creates the production bundle in `dist`.
- `npm run preview` serves the production build locally after building.
