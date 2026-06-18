# EstateHub

A fullstack real-estate platform for browsing, listing, and managing property listings. The frontend is a Vite + React SPA and the backend is an ASP.NET Core API backed by MongoDB.

## Tech Stack

| Layer     | Technology                        |
| --------- | --------------------------------- |
| Frontend  | Vite, React, TypeScript           |
| Backend   | C# / ASP.NET Core (.NET 8)       |
| Database  | MongoDB 7                         |
| Storage   | S3-compatible object storage      |
| Container | Docker & Docker Compose           |

## Project Structure

```
estatehub/
├── frontend/          # Vite + React SPA
├── backend/           # ASP.NET Core Web API
├── docker-compose.yml # Multi-service orchestration
├── .env.example       # Environment variable template
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9
- **.NET SDK** ≥ 8.0
- **MongoDB** 7 (local install or Docker)
- **Docker** & **Docker Compose** (optional, for containerised setup)

## Getting Started

### 1. Clone and configure

```bash
cp .env.example .env
# Edit .env with your actual values (JWT_SECRET, S3 keys, etc.)
```

### 2. Run in development (two terminals)

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

The dev server starts at [http://localhost:5173](http://localhost:5173).

**Backend**

```bash
cd backend
dotnet run
```

The API starts at [http://localhost:5000](http://localhost:5000).

### 3. Run with Docker Compose

```bash
docker-compose up --build
```

This brings up three services:

| Service  | URL / Port              |
| -------- | ----------------------- |
| Frontend | http://localhost:5173    |
| Backend  | http://localhost:5000    |
| MongoDB  | localhost:27017         |

To stop all services:

```bash
docker-compose down
```

To stop and remove persisted data:

```bash
docker-compose down -v
```

## Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable          | Description                              |
| ----------------- | ---------------------------------------- |
| `MONGODB_URI`     | MongoDB connection string                |
| `JWT_SECRET`      | Secret used to sign JWT tokens           |
| `ALLOWED_ORIGINS` | Comma-separated CORS allowed origins     |
| `VITE_API_URL`    | Base URL the frontend uses for API calls |
| `S3_BUCKET`       | S3 bucket name for media uploads         |
| `S3_REGION`       | AWS region for the S3 bucket             |
| `S3_ACCESS_KEY`   | S3 access key                            |
| `S3_SECRET_KEY`   | S3 secret key                            |
| `EMAIL_FROM`      | Sender address for outbound emails       |

## API

All backend routes are prefixed with `/api/v1/`. A health-check endpoint is available at `GET /api/health`.

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
