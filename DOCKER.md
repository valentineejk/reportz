# Docker Deployment Guide

Complete guide for deploying Reportz using Docker and Docker Compose.

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Make (optional, for convenience commands)

## Quick Start

### 1. Environment Setup

Copy the Docker environment file:

```bash
cp .env.docker.example .env.docker
```

Edit `.env.docker` and configure:

```env
# Change this in production!
JWT_SECRET=your-super-secret-jwt-key

# Optional: Add Cloudinary credentials for receipt uploads
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# API URL for frontend (keep as is for Docker)
VITE_API_URL=http://localhost:8080/api
```

### 2. Launch with Make (Recommended)

```bash
# Show all available commands
make help

# Complete setup and start
make setup
make up
```

### 3. Launch with Docker Compose (Manual)

```bash
# Build images
docker-compose build

# Start services
docker-compose --env-file .env.docker up -d

# View logs
docker-compose logs -f
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **API Health**: http://localhost:8080/health
- **PostgreSQL**: localhost:5432

## Makefile Commands

### Essential Commands

```bash
make help          # Show all available commands
make up            # Start all services
make down          # Stop all services
make logs          # View logs from all services
make restart       # Restart all services
make status        # Show service status
```

### Development Commands

```bash
make dev-backend   # Run backend locally (without Docker)
make dev-frontend  # Run frontend locally (without Docker)
make install       # Install all dependencies locally
```

### Service-Specific Commands

```bash
make logs-backend    # View only backend logs
make logs-frontend   # View only frontend logs
make logs-db         # View only database logs
make backend-shell   # Open backend container shell
make frontend-shell  # Open frontend container shell
make db-shell        # Open PostgreSQL shell
```

### Build Commands

```bash
make build            # Build all images
make build-backend    # Build only backend
make build-frontend   # Build only frontend
make rebuild          # Rebuild and restart all
```

### Database Commands

```bash
make migrate       # Run database migrations
make backup-db     # Backup database
make restore-db FILE=backups/backup.sql  # Restore database
```

### Cleanup Commands

```bash
make stop          # Stop containers (keep data)
make down          # Stop and remove containers (keep data)
make clean         # Remove everything (containers, volumes, images)
```

## Architecture

### Services

The Docker setup includes 3 services:

1. **postgres** (Port 5432)
   - PostgreSQL 15 Alpine
   - Persistent data volume
   - Auto-initializes schema on first run
   - Health checks enabled

2. **backend** (Port 8080)
   - Go API with Gin framework
   - Multi-stage build for small image size
   - Connects to postgres service
   - Health checks via /health endpoint

3. **frontend** (Port 3000)
   - React SPA with Nginx
   - Production-optimized build
   - Gzip compression enabled
   - Health checks enabled

### Network

All services communicate via a custom bridge network `reportz-network`.

### Volumes

- `postgres_data`: Persists database data across container restarts

## Configuration

### Environment Variables

#### Backend (.env.docker)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Backend port (default: 8080)
- `CLOUDINARY_*`: Cloud storage credentials (optional)

#### Frontend (build-time)
- `VITE_API_URL`: Backend API URL

### Ports

Default ports (can be changed in docker-compose.yml):
- Frontend: 3000
- Backend: 8080
- PostgreSQL: 5432

To change ports, edit `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - "8000:80"  # Host:Container
```

## Production Deployment

### 1. Update Environment Variables

```bash
# Generate a secure JWT secret
openssl rand -base64 32

# Edit .env.docker with production values
vim .env.docker
```

### 2. Configure Cloudinary (for receipt uploads)

Add your Cloudinary credentials to `.env.docker`:

```env
CLOUDINARY_CLOUD_NAME=your-prod-cloud
CLOUDINARY_API_KEY=your-prod-key
CLOUDINARY_API_SECRET=your-prod-secret
```

### 3. Update Frontend API URL

If deploying to a domain, update in `.env.docker`:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

### 4. Deploy

```bash
# Build with production config
make prod-up

# Or manually
docker-compose --env-file .env.docker up -d --build
```

### 5. Setup Reverse Proxy (Optional)

For production, use Nginx or Traefik as a reverse proxy:

```nginx
# Example Nginx config
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Monitoring

### View Logs

```bash
# All services
make logs

# Specific service
make logs-backend
make logs-frontend
make logs-db
```

### Check Health

```bash
# Service status
make status

# Backend health
curl http://localhost:8080/health

# Frontend health
curl http://localhost:3000/health
```

### Resource Usage

```bash
# Container stats
docker stats

# Disk usage
docker system df
```

## Troubleshooting

### Services won't start

```bash
# Check logs
make logs

# Check service status
make status

# Restart services
make restart
```

### Database connection issues

```bash
# Check postgres health
docker exec reportz-postgres pg_isready -U postgres

# View database logs
make logs-db

# Connect to database
make db-shell
```

### Port conflicts

If ports are already in use, edit `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - "3001:80"  # Change 3000 to 3001
```

### Frontend can't connect to backend

1. Check backend is running: `curl http://localhost:8080/health`
2. Check CORS is enabled in backend (already configured)
3. Verify `VITE_API_URL` in `.env.docker`
4. Rebuild frontend: `make build-frontend && make restart`

### Database migration errors

```bash
# Run migrations manually
make migrate

# Or execute SQL directly
docker exec -i reportz-postgres psql -U postgres reportz < backend/db/migrations/001_init.sql
```

### Out of disk space

```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Complete cleanup
make clean
```

## Backup & Restore

### Backup Database

```bash
# Using Make
make backup-db

# Manual
docker exec reportz-postgres pg_dump -U postgres reportz > backup.sql
```

### Restore Database

```bash
# Using Make
make restore-db FILE=backups/backup_20241202.sql

# Manual
docker exec -i reportz-postgres psql -U postgres reportz < backup.sql
```

### Backup Volumes

```bash
# Backup postgres volume
docker run --rm -v reportz_postgres_data:/data -v $(pwd):/backup \
  alpine tar czf /backup/postgres-backup.tar.gz -C /data .
```

## Development

### Local Development (without Docker)

```bash
# Backend
make dev-backend

# Frontend (in another terminal)
make dev-frontend
```

### Rebuild Single Service

```bash
# Backend only
make build-backend
docker-compose up -d backend

# Frontend only
make build-frontend
docker-compose up -d frontend
```

### Access Container Shell

```bash
# Backend
make backend-shell

# Frontend
make frontend-shell

# Database
make db-shell
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Build and deploy
        run: |
          make build
          make up
```

### Docker Hub

```bash
# Tag images
docker tag reportz-backend username/reportz-backend:latest
docker tag reportz-frontend username/reportz-frontend:latest

# Push to registry
docker push username/reportz-backend:latest
docker push username/reportz-frontend:latest
```

## Security Considerations

1. **Change JWT Secret**: Use a strong, random secret in production
2. **Use HTTPS**: Deploy behind a reverse proxy with SSL
3. **Limit Ports**: Only expose necessary ports
4. **Update Images**: Regularly update base images
5. **Scan Images**: Use `docker scan` to check for vulnerabilities
6. **Secrets Management**: Use Docker secrets or env file permissions

```bash
# Set proper permissions
chmod 600 .env.docker
```

## Performance Tuning

### Database

```yaml
postgres:
  environment:
    POSTGRES_SHARED_BUFFERS: 256MB
    POSTGRES_EFFECTIVE_CACHE_SIZE: 1GB
```

### Backend

```dockerfile
# Multi-threading
ENV GOMAXPROCS=4
```

### Frontend

Already optimized with:
- Gzip compression
- Static asset caching
- Minified builds

## Support

For issues:
1. Check logs: `make logs`
2. Check status: `make status`
3. Review this guide
4. Check GitHub issues

## License

MIT
