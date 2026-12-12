# GeoAssist

GeoAssist is a web application for clients to register service sites and request field interventions, and for technicians to find nearby work and record its progress.

## Technology stack

- MongoDB and Mongoose for data storage
- Node.js and Express for the REST API
- React and Vite for the web application
- Leaflet and React Leaflet for maps
- Turf.js for checking whether points lie inside sector boundaries
- JWT for login sessions and bcryptjs for password hashing

## Project structure

```text
client/                 React application
  public/data/          Included sector GeoJSON
  src/components/       Forms, layouts, map, and shared UI
  src/pages/            Login and role dashboards
  src/services/         API request functions
server/                 Express application
  src/config/           MongoDB connection
  src/controllers/      HTTP request handlers
  src/data/             Included sector GeoJSON
  src/middlewares/      Authentication, roles, and errors
  src/models/           Mongoose schemas
  src/routes/           API route definitions
  src/seeders/          Local development seed commands
  src/services/         Application and database logic
```

## Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB connection string

## Install dependencies

Open a terminal at the project root, then install each application’s dependencies:

```bash
cd server
npm install
cd ../client
npm install
```

## Environment variables

Create local environment files by copying the examples. Do not commit your local `.env` files.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Set these values in `server/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | API port. Defaults to `5000` if omitted. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Private key used to sign and verify login tokens. Use a long random value. |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d`. |
| `CLIENT_ORIGIN` | Browser origin allowed by the API, usually `http://localhost:5173` for local development. |
| `SEED_CLIENT_PASSWORD` | Optional local password for the two seeded client accounts. |
| `SEED_TECHNICIAN_PASSWORD` | Optional local password for the two seeded technician accounts. |

Set `VITE_API_URL` in `client/.env` to the API base URL, including `/api`. For local development use `http://localhost:5000/api`.

The example files contain placeholders only. Never use example values as production secrets.

#
## Start the applications

Start the API in one terminal:

```bash
cd server
npm run dev
```

Start the React application in another terminal:

```bash
cd client
npm run dev
```

Open the Vite URL printed in the client terminal. The API listens on `PORT` and must connect to MongoDB before accepting requests.

## User roles and workflows

### Client

- Sign in and open the client dashboard.
- Select a point inside a sector to create a site.
- Create interventions for a site, in that site’s sector.
- Edit or delete sites and eligible interventions.
- Open an intervention’s details to view status history and notes. Clients can add notes before completion; notes remain visible after completion.

### Technician

- Sign in and set availability to available.
- Update the current location using browser location permission.
- View interventions across the supported sectors on the map, filter them by status, and use marker actions to take or update assigned work.
- Search for up to five nearby open interventions.
- Take one intervention, start it, and complete it.
- Add notes while the intervention is active and view the latest intervention’s notes afterward.
