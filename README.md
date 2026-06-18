# StockPulse | Inventory & Order Management System

StockPulse is a production-grade, highly optimized **Inventory & Order Management System** built for a technical assessment. It demonstrates clean architecture, robust transaction management, and a high-fidelity reactive user interface.

---

## 🌟 Key Engineering Novelties

Below are the core technical achievements and design patterns that make this project robust:

### 1. Concurrent Stock Allocation (Strict Transactional Safety)
In highly concurrent environments, multiple customers might attempt to buy the same product simultaneously, leading to race conditions and "double-allocation" errors. 
- StockPulse solves this by enforcing database-level transaction locks using PostgreSQL `WITH FOR UPDATE` on inventory records.
- If concurrent requests arrive, they are queued and evaluated sequentially.
- If any check fails (e.g. stock goes below the ordered quantity), the entire transaction is rolled back, guaranteeing that database levels never go negative.

### 2. SQLite / Postgres Dynamic Query Adaptability
To allow tests to run instantly locally and in CI, the backend is configured to use a transient in-memory SQLite database for test suites.
- Because SQLite does not natively support `WITH FOR UPDATE` syntax, the database service layer dynamically detects the database dialect name.
- It automatically bypasses the lock statement on SQLite during tests, while keeping it fully operational for PostgreSQL in development and production Docker containers.

### 3. Automated Inventory Recovery
If an order is cancelled or deleted, the system retrieves the associated order items and automatically increases the corresponding product quantities in the inventory table. This recovery is wrapped in an atomic database transaction to prevent mismatched states.

### 4. Unified Envelope & Robust Error Interception
To ensure clean frontend integration and consistent API behavior, a custom FastAPI exception middleware intercepts validation errors (422) and unhandled runtime exceptions (500). All errors are parsed and repackaged into a standard envelope layout:
```json
{
  "success": false,
  "message": "Friendly validation/error description",
  "data": null
}
```

### 5. High-Fidelity Glassmorphism UI
The frontend features a responsive UI designed with:
- **Radial Glow Blobs**: Pulse animations in the background representing modern SaaS layout styles.
- **Glassmorphism Panels**: Semi-transparent, blurred backdrop layers (`backdrop-filter`) with glowing border indicators.
- **Blueprint Grid Pattern**: Subtle developer-focused grids.

---

## 🏗️ Architecture Design

```text
               +-------------------------------------------------+
               |                   Web Browser                   |
               |             (Accesses localhost:3000)           |
               +-----------------------+-------------------------+
                                       |
                                       | HTTP Requests
                                       v
               +-------------------------------------------------+
               |              Frontend Container (Nginx)         |
               |  Serves React SPA statically                    |
               |  Proxies /api requests to backend:8000          |
               +-----------------------+-------------------------+
                                       |
                                       | Internal Network Request
                                       v
               +-------------------------------------------------+
               |             Backend Container (FastAPI)         |
               |  FastAPI application server                     |
               |  Exposes REST APIs & Swagger (/docs)            |
               +-----------------------+-------------------------+
                                       |
                                       | SQLAlchemy ORM
                                       v
               +-------------------------------------------------+
               |                Database Container               |
               |  PostgreSQL 15 Database                         |
               +-----------------------+-------------------------+
```

### Reverse Proxy Configuration
By packaging the static frontend into an Nginx container and proxying `/api` paths to the backend container internally, we completely avoid Cross-Origin Resource Sharing (CORS) complications and eliminate hardcoded API endpoints in production static build assets.

---

## 🛠️ Local Setup Instructions

Ensure you have **Docker** and **Docker Desktop** running.

1. **Clone & Navigate** to the project directory:
   ```bash
   cd inventory-system
   ```

2. **Copy Environment Configuration**:
   ```bash
   cp .env.example .env
   ```

3. **Spin Up Containers**:
   ```bash
   make dev
   ```

4. **Run Database Migrations**:
   In a separate terminal window, run the Alembic migrations to create Postgres tables:
   ```bash
   make migrate
   ```

5. **Seed the Database**:
   Populate the database with sample products, customers, and order history:
   ```bash
   make seed
   ```

6. **Open Browser**:
   - Web Dashboard: [http://localhost:3000](http://localhost:3000)
   - Interactive API Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🧪 Running Automated Tests

A comprehensive testing suite is set up for both backend and frontend.

### Local virtual environment setup
```bash
# Set up backend virtual environment
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt

# Install frontend dependencies
cd frontend && npm install
```

### Execute tests
```bash
# Run all tests
make test

# Run backend tests (Pytest)
make test-backend

# Run frontend tests (Vitest)
make test-frontend
```

---

## 🚀 Public Cloud Deployment

This project is fully ready for zero-cost deployment on free cloud tiers:
- **Database**: **Neon PostgreSQL** (neon.tech)
- **Backend API**: **Render** (render.com) (Docker runtime configuration included)
- **Frontend SPA**: **Vercel** (vercel.com) (Vite configuration included)

Detailed deployment instructions are documented inside **[DEPLOYMENT.md](file:///Users/nishneo/inventory-system/DEPLOYMENT.md)**.

---

## 📁 Repository Directory Structure

```text
inventory-system/
├── backend/
│   ├── app/
│   │   ├── core/         # Config & DB engine
│   │   ├── models/       # SQLAlchemy Postgres models
│   │   ├── routers/      # API Endpoint handlers
│   │   ├── schemas/      # Pydantic validation schemas
│   │   └── services/     # Order & Inventory business logic
│   ├── tests/            # Pytest test suite (transient SQLite)
│   ├── Dockerfile        # Backend API Docker compiler
│   └── requirements.txt  # Python packages
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios interceptors & apiClient
│   │   ├── pages/        # Dashboard, Products, Customers, Orders
│   │   └── App.jsx       # Layout shell and routing
│   ├── Dockerfile        # Nginx production build compiler
│   └── package.json      # Node scripts and dependencies
├── .github/workflows/    # CI/CD pipelines (GitHub Actions)
├── Makefile              # Helper scripts
└── docker-compose.yml    # Main local orchestration build
```

---

## 📋 Makefile Reference

- `make dev`: Build and start containers in the foreground.
- `make down`: Stop and tear down all active containers.
- `make logs`: View live aggregated logs from all services.
- `make migrate`: Run database migrations head upgrade.
- `make seed`: Populate mock database entries.
- `make test`: Run all frontend and backend tests.
- `make docker-build REGISTRY=<username>`: Compile production-ready Docker images.
- `make docker-push REGISTRY=<username>`: Push compiled images to public registry.
