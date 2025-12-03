# Reportz Frontend

A beautiful, modern React frontend for the Reportz expense reporting system built with Vite, TypeScript, and Tailwind CSS.

## Quick Start

### 1. Install Dependencies

Due to npm permission issues encountered, you'll need to install the missing dependencies:

```bash
# Fix npm permissions first
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) node_modules

# Install dependencies
npm install --legacy-peer-deps react-router-dom axios clsx tailwind-merge class-variance-authority
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set your backend URL:
```
VITE_API_URL=http://localhost:8080/api
```

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Features

### Authentication
- **Register**: Create a new account with email and password
- **Login**: Secure JWT-based authentication
- **Protected Routes**: Automatic redirect to login for unauthenticated users

### Dashboard
- **Statistics Overview**:
  - Total number of reports
  - Total expense amount
  - Average expense amount
- **Recent Reports**: Quick view of your 5 most recent reports

### Reports Management
- **Create Reports**: Add new expense reports with:
  - Store name
  - Amount
  - Location
  - Date
  - Receipt upload (images)
- **Edit Reports**: Update existing reports
- **Delete Reports**: Remove reports with confirmation
- **Filter Reports**:
  - By location
  - By year and month
  - Combined filters
- **View Receipts**: Click to view uploaded receipt images

### UI/UX
- Modern, clean design with Tailwind CSS
- Fully responsive (mobile, tablet, desktop)
- Beautiful form components
- Loading states
- Error handling with user-friendly messages
- Smooth transitions and hover effects

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui inspired components** - Beautiful, accessible components

## API Integration

All API calls are centralized in [src/services/api.ts](src/services/api.ts)

## Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Troubleshooting

### Dependencies Not Found
```bash
sudo chown -R $(whoami) ~/.npm
npm install --legacy-peer-deps
```

### Backend Connection Issues
- Ensure backend is running on `http://localhost:8080`
- Check `.env` has correct `VITE_API_URL`
- Verify CORS is enabled in backend

For more details, see [SETUP.md](SETUP.md)
