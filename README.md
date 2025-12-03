# Reportz - Expense Report Management System

A full-stack application for managing expense reports with receipt uploads, built with Go + Gin + PostgreSQL on the backend and React + TypeScript + Tailwind CSS on the frontend.

## Project Structure

```
reportz/
├── backend/           # Go backend with Gin framework
│   ├── config/       # Configuration management
│   ├── db/           # Database code (sqlc generated)
│   ├── handlers/     # HTTP request handlers
│   ├── middleware/   # Authentication middleware
│   ├── utils/        # Utility functions
│   └── main.go       # Entry point
└── frontend/         # React frontend with TypeScript
    ├── src/
    │   ├── components/   # UI components
    │   ├── contexts/     # React contexts
    │   ├── pages/        # Page components
    │   ├── services/     # API integration
    │   └── types/        # TypeScript types
    └── ...
```

## Features

### Backend (Go + Gin + PostgreSQL)
✅ JWT-based authentication with bcrypt password hashing
✅ User registration and login
✅ CRUD operations for expense reports
✅ File upload to Cloudinary for receipts
✅ Query reports by location, month, or both
✅ Report statistics (total, average, count)
✅ RESTful API with proper error handling
✅ CORS enabled for frontend integration
✅ sqlc for type-safe database operations

### Frontend (React + TypeScript + Tailwind)
✅ Modern, responsive UI with Tailwind CSS
✅ User authentication with protected routes
✅ Dashboard with statistics overview
✅ Create, edit, and delete reports
✅ Filter reports by location and date
✅ Receipt image upload
✅ Beautiful shadcn/ui inspired components
✅ Full TypeScript support
✅ Axios for API integration

## Quick Start

### 🐳 Docker (Recommended)

The easiest way to run the entire application:

```bash
# Copy environment file
cp .env.docker.example .env.docker

# Edit .env.docker with your settings (especially JWT_SECRET)
vim .env.docker

# Start everything with Make
make up

# Or with Docker Compose directly
docker-compose --env-file .env.docker up -d
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- PostgreSQL: localhost:5432

**Useful Make commands:**
```bash
make help          # Show all available commands
make logs          # View logs
make down          # Stop all services
make restart       # Restart services
make clean         # Remove everything
```

See [DOCKER.md](DOCKER.md) for complete Docker documentation.

### 💻 Local Development

### Prerequisites
- Go 1.21+
- PostgreSQL 14+
- Node.js 18+
- npm or yarn
- (Optional) Docker & Docker Compose
- (Optional) Make

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Create database and run migrations:
```bash
createdb reportz
psql -d reportz -f db/migrations/001_init.sql
```

4. Run the server:
```bash
go run main.go
```

Backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Fix npm permissions and install dependencies:
```bash
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) node_modules
npm install --legacy-peer-deps react-router-dom axios clsx tailwind-merge class-variance-authority
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your backend URL
```

4. Run the development server:
```bash
npm run dev
```

Frontend will start on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Reports (All Protected)
- `POST /api/reports` - Create report
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id` - Get single report
- `PUT /api/reports/:id` - Update report
- `DELETE /api/reports/:id` - Delete report
- `GET /api/reports/by-location?location=X` - Filter by location
- `GET /api/reports/by-month?year=X&month=Y` - Filter by month
- `GET /api/reports/by-location-month?location=X&year=Y&month=Z` - Combined filter
- `GET /api/reports/stats` - Get statistics

## Database Schema

### Users Table
- id (serial)
- email (varchar, unique)
- password_hash (varchar)
- full_name (varchar)
- created_at, updated_at (timestamp)

### Reports Table
- id (serial)
- user_id (integer, FK to users)
- store_name (varchar)
- amount (decimal)
- location (varchar)
- receipt_url (text, nullable)
- report_date (timestamp)
- created_at, updated_at (timestamp)

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/reportz?sslmode=disable
JWT_SECRET=your-secret-key-change-in-production
PORT=8080
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8080/api
```

## Tech Stack

### Backend
- **Go** - Programming language
- **Gin** - Web framework
- **PostgreSQL** - Database
- **sqlc** - Type-safe SQL code generation
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Cloudinary** - File uploads

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Axios** - HTTP client

## Screenshots & Demo

### Features
- Clean, modern interface
- Mobile responsive design
- Real-time form validation
- Loading states and error handling
- Intuitive navigation
- Receipt preview

## Development

### Backend
```bash
cd backend
go run main.go          # Run server
go build               # Build binary
sqlc generate          # Regenerate DB code
```

### Frontend
```bash
cd frontend
npm run dev            # Development server
npm run build          # Production build
npm run preview        # Preview build
npm run lint           # Lint code
```

## Documentation

- **[DOCKER.md](DOCKER.md)** - Complete Docker deployment guide
- [Backend README](backend/README.md) - Detailed backend documentation
- [Backend Quickstart](backend/QUICKSTART.md) - Quick testing guide
- [Frontend README](frontend/README.md) - Frontend documentation
- [Frontend Setup](frontend/SETUP.md) - Detailed setup guide

## Deployment

### Docker Deployment (Production)

```bash
# Setup environment
cp .env.docker.example .env.docker
vim .env.docker  # Add production settings

# Deploy
make prod-up

# Or manually
docker-compose --env-file .env.docker up -d --build
```

### Makefile Commands

```bash
make up            # Start all services
make down          # Stop all services
make logs          # View logs
make restart       # Restart services
make status        # Show service status
make backup-db     # Backup database
make clean         # Clean everything
```

See [DOCKER.md](DOCKER.md) for more commands and details.

## License

MIT
