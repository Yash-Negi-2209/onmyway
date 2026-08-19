# OnMyWay — Constraint-Based Route Optimizer

**Live demo:** https://onmyway.onrender.com
*(Free-tier hosting — the instance sleeps after ~15 minutes of inactivity, so the first load may take 30–60 seconds to wake up.)*

OnMyWay solves single-driver route optimization the way real-world delivery platforms do: given a depot and a list of stops, it computes the fastest visiting order using real road-network travel times, and can respect per-stop delivery time windows and service durations along the way.

This is a practical, working slice of the same class of problem that companies like Amazon and DPD solve at massive scale — the [Vehicle Routing Problem (VRP)](https://en.wikipedia.org/wiki/Vehicle_routing_problem), here scoped to a single vehicle (a well-known variant called the Traveling Salesman Problem, extended with time-window and service-time constraints).

---

## What it actually does

1. You mark a depot and a set of delivery stops — either by clicking on a map or searching addresses.
2. For each stop, you can optionally set:
   - A **delivery time window** (e.g., "must arrive between 2 PM and 4 PM")
   - A **service time** (how long the driver spends at that stop before moving on)
3. The backend fetches a real driving-time matrix between every pair of points from **OSRM**, routed over the actual road network — not straight-line distance.
4. **Google OR-Tools** solves for the optimal visiting order, honoring any time-window constraints, using constraint programming over a Time dimension.
5. The frontend draws the resulting route as an actual road-following path, with numbered stops and estimated arrival times for each one.

---

## Why this problem is harder than it sounds

A naive "shortest path" or straight-line-distance approach gets the wrong answer in ways that matter in the real world:

- **Straight-line distance ignores roads.** Two points that are 2 km apart as the crow flies might be a 15-minute drive around a lake or a one-way system. OnMyWay uses OSRM's real road-network routing for every distance/duration calculation, never haversine distance.
- **"Fastest order" isn't just "nearest neighbor."** With 10 stops, there are 10! (3.6 million) possible visiting orders. OR-Tools uses constraint programming and local search metaheuristics to find a near-optimal order without brute-forcing all of them.
- **Time windows change what "optimal" even means.** If a stop can only be visited between 8–9 AM, the solver may need to visit a farther stop first, wait, or reorder the entire route — a pure distance-minimization approach can't handle this at all. OnMyWay models this properly using OR-Tools' `Time` dimension, not a post-hoc filter.
- **Service time compounds through the whole route.** Every minute spent parking and handing off a package at stop 3 delays every arrival estimate after it. OnMyWay folds service time directly into the routing cost function, so downstream arrival times and time-window feasibility checks are accurate.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Backend framework | **Quarkus** (Java) | Fast startup, live reload in dev mode, lightweight container images |
| Route solver | **Google OR-Tools** (`ortools-java`) | Industry-standard constraint solver for vehicle routing problems |
| Real-world routing | **OSRM** (Open Source Routing Machine) | Real driving distances/durations and road-following route geometry, not straight-line estimates |
| Geocoding | **Nominatim** (OpenStreetMap) | Converts typed addresses into coordinates |
| Frontend | **React + Tailwind CSS** | Component-driven UI, utility-first styling for a clean, custom design |
| Map rendering | **React-Leaflet** (Leaflet.js) | Interactive map, draggable markers, route polyline rendering |
| Build tool (frontend) | **Vite** | Fast dev server, builds directly into Quarkus's static resource folder |
| Containerization | **Docker** (multi-stage build) | Compiles from source in a build stage, ships a minimal JRE-only runtime image |
| Hosting | **Render** (free tier) | Docker-native deploys straight from a GitHub-connected repo |

---

## Architecture

```
┌─────────────────────────────────────────────┐
│  React frontend (Landing page + Map UI)      │
│  Vite build → served as static files          │
│  by Quarkus itself (single deployable unit)   │
└───────────────────┬───────────────────────────┘
                     │ REST (JSON)
┌────────────────────▼───────────────────────────┐
│  Quarkus backend                                │
│                                                  │
│  RouteOptimizationResource  (POST /api/optimize)│
│  GeocodingResource          (POST /api/geocode) │
│         │                                       │
│         ├─→ GeocodingService  → NominatimClient │
│         ├─→ MatrixService     → OsrmClient      │
│         │      (/table — driving-time matrix)   │
│         ├─→ RouteSolverService (OR-Tools)       │
│         │      (optimal visiting order,         │
│         │       time-window + service-time      │
│         │       constraints)                    │
│         └─→ RouteGeometryService → OsrmClient   │
│                (/route — real road polyline)    │
└──────────────────────────────────────────────────┘
```

The frontend and backend are deployed as a **single container** — React's production build is compiled directly into Quarkus's static resource directory, so there's one Docker image, one Render service, and no CORS configuration needed (same-origin throughout).

---

## Key Features

- **Real road-network routing** — every distance/duration figure comes from OSRM's actual driving calculations, including the drawn route polyline.
- **Constraint-based solving** — OR-Tools finds the true optimal (or near-optimal, for larger problems) visiting order, not just a greedy nearest-neighbor guess.
- **Per-stop delivery time windows** — set an hour-of-day window per stop; the solver respects it, or reports if no feasible route exists.
- **Service time modeling** — accounts for time spent at each stop, not just time on the road, for realistic total-route and arrival-time estimates.
- **Address search** — geocode a typed address directly to a map pin via Nominatim, no need to manually locate it on the map.
- **Draggable pins** — adjust any stop's location after the fact; the route recalculates on the next optimize.
- **Departure-time aware** — arrival times and time windows are computed relative to a driver-set departure time, shown as real clock times, not raw seconds-since-midnight.
- **Graceful error handling** — a global exception mapper returns clean, human-readable JSON errors (infeasible time windows, unreachable OSRM/Nominatim, invalid input) instead of raw stack traces.

---

## Project Structure

```
onmyway/
├── pom.xml
├── src/main/
│   ├── docker/Dockerfile.jvm       # Multi-stage Docker build
│   ├── java/com/yash/onmyway/
│   │   ├── client/                 # OSRM & Nominatim REST client interfaces
│   │   ├── model/                  # Request/response DTOs
│   │   ├── service/                # Geocoding, matrix, solver, geometry logic
│   │   ├── resource/                # REST endpoints
│   │   └── exception/               # Global error handling
│   └── resources/
│       ├── application.properties
│       └── META-INF/resources/     # React production build output (generated)
└── frontend/                        # React + Tailwind source
    └── src/
        ├── pages/                   # LandingPage, OptimizerPage
        ├── components/              # Map controls, popups, route summary
        ├── api/                     # Backend API client
        └── utils/                   # Time formatting, marker icons
```

---

## Running Locally

### Prerequisites
- JDK 21
- Node.js + npm (for the frontend)
- Docker (optional, for containerized testing)

### Backend
```bash
./mvnw quarkus:dev
```
Runs on `http://localhost:8080` with live reload.

### Frontend (development, with hot reload)
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`, proxying `/api/*` calls to the Quarkus backend on 8080.

### Frontend (production build)
```bash
cd frontend
npm run build
```
Builds directly into `src/main/resources/META-INF/resources`, so a subsequent `./mvnw quarkus:dev` or Docker build serves the compiled React app.

### Docker
```bash
./mvnw package -DskipTests
docker build -f src/main/docker/Dockerfile.jvm -t onmyway .
docker run -i --rm -p 8080:8080 onmyway
```

---

## API

### `POST /api/geocode`
Body: plain text address string.
Returns: `{ label, lat, lng }`

### `POST /api/optimize`
Body:
```json
{
  "depot": { "label": "Depot", "lat": 12.9716, "lng": 77.5946, "serviceTimeSeconds": 0 },
  "stops": [
    {
      "label": "Stop 1",
      "lat": 12.9352,
      "lng": 77.6245,
      "serviceTimeSeconds": 300,
      "windowStartSeconds": 3600,
      "windowEndSeconds": 7200
    }
  ]
}
```
Returns the optimized visiting order, total distance/duration, road-following route geometry (GeoJSON), and estimated arrival time at each stop.

Swagger UI available at `/q/swagger-ui` for interactive testing.

---

## Known Limitations & Tradeoffs

- **No live traffic data.** OSRM's routing is based on road type and speed limits, not real-time congestion — a route estimate at 9 AM and 2 PM will be identical even in cities with heavy peak-hour traffic. Google's Routes API (`computeRouteMatrix` with traffic-aware routing) would solve this but requires a billed Google Cloud project; this is a deliberate scope decision to keep the project fully free and self-contained, not an oversight.
- **Public OSRM/Nominatim servers.** This project uses the free public demo instances of both, which have usage policies (Nominatim: max 1 request/second) and no uptime guarantee. For production use, both have official Docker images and should be self-hosted.
- **Free-tier hosting cold starts.** The live demo sleeps after ~15 minutes idle and takes 30–60 seconds to wake on the next request.
- **Single-vehicle only.** This solves the single-driver case (TSP with constraints), not multi-vehicle fleet routing (VRP) — a natural extension, but a meaningfully larger problem (vehicle capacity constraints, load balancing across drivers, etc.).

---

## Potential Extensions

- Multi-vehicle routing (VRP) with capacity constraints
- Optional traffic-aware routing via Google Routes API as a toggle
- Persisted routes / delivery history
- Real-time driver location tracking during an active route

---

## Built With

Quarkus · Google OR-Tools · OSRM · Nominatim · React · Tailwind CSS · Leaflet · Docker · Render
