# Reportz Backend API

A Go backend application built with Gin, PostgreSQL, and sqlc for managing expense reports with authentication and receipt uploads.

## Features

- JWT-based authentication
- User registration and login
- Create, read, update, and delete reports
- Upload receipt images to Cloudinary
- Query reports by location, month, or both
- Report statistics

## Tech Stack

- **Framework**: Gin
- **Database**: PostgreSQL
- **ORM**: sqlc
- **Authentication**: JWT
- **File Upload**: Cloudinary
- **Password Hashing**: bcrypt

## Prerequisites

- Go 1.21+
- PostgreSQL 14+
- sqlc (for regenerating database code)
- Cloudinary account (optional, for receipt uploads)

## Setup

1. Clone the repository and navigate to the backend directory

2. Install dependencies:
```bash
go mod download
```

3. Copy the example environment file and configure it:
```bash
cp .env.example .env
```

4. Edit `.env` with your database and Cloudinary credentials

5. Create the database:
```bash
createdb reportz
```

6. Run the migrations:
```bash
psql -d reportz -f db/migrations/001_init.sql
```

7. Run the application:
```bash
go run main.go
```

The server will start on `http://localhost:8080`

## API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Reports

All report endpoints require authentication via Bearer token.

#### Create Report
```http
POST /api/reports
Authorization: Bearer <token>
Content-Type: multipart/form-data

store_name: "Walmart"
amount: 99.99
location: "New York"
report_date: "2024-01-15" (optional, defaults to now)
receipt: <file> (optional)
```

#### Get All Reports
```http
GET /api/reports
Authorization: Bearer <token>
```

#### Get Report by ID
```http
GET /api/reports/:id
Authorization: Bearer <token>
```

#### Update Report
```http
PUT /api/reports/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data

store_name: "Target"
amount: 150.00
location: "Los Angeles"
report_date: "2024-01-20"
receipt: <file> (optional)
```

#### Delete Report
```http
DELETE /api/reports/:id
Authorization: Bearer <token>
```

#### Get Reports by Location
```http
GET /api/reports/by-location?location=New York
Authorization: Bearer <token>
```

#### Get Reports by Month
```http
GET /api/reports/by-month?year=2024&month=1
Authorization: Bearer <token>
```

#### Get Reports by Location and Month
```http
GET /api/reports/by-location-month?location=New York&year=2024&month=1
Authorization: Bearer <token>
```

#### Get Report Statistics
```http
GET /api/reports/stats
Authorization: Bearer <token>
```

Returns:
```json
{
  "total_reports": 10,
  "total_amount": "1234.56",
  "average_amount": "123.45"
}
```

### Health Check
```http
GET /health
```

## Database Schema

### Users Table
- `id` (serial, primary key)
- `email` (varchar, unique)
- `password_hash` (varchar)
- `full_name` (varchar)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### Reports Table
- `id` (serial, primary key)
- `user_id` (integer, foreign key)
- `store_name` (varchar)
- `amount` (decimal)
- `location` (varchar)
- `receipt_url` (text, nullable)
- `report_date` (timestamp)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Development

### Regenerating sqlc Code

If you modify the SQL queries or schema:

```bash
sqlc generate
```

### Project Structure

```
backend/
├── config/          # Configuration loader
├── db/              # Database code (sqlc generated)
│   ├── migrations/  # SQL migration files
│   └── queries/     # SQL queries
├── handlers/        # HTTP request handlers
├── middleware/      # Middleware (auth, etc.)
├── models/          # Data models (if needed)
├── utils/           # Utility functions (JWT, upload, etc.)
├── main.go          # Application entry point
└── sqlc.yaml        # sqlc configuration
```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT signing
- `PORT`: Server port (default: 8080)
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret

## License

MIT
