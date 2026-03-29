# Getting Started

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [QUICKSTART.md](file://QUICKSTART.md)
- [TROUBLESHOOTING.md](file://TROUBLESHOOTING.md)
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/.env.example](file://backend/.env.example)
- [backend/server.js](file://backend/server.js)
- [backend/config/database.js](file://backend/config/database.js)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/Auth/Signup.jsx](file://frontend/src/pages/Auth/Signup.jsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Environment Configuration](#environment-configuration)
5. [Starting Development Servers](#starting-development-servers)
6. [Accessing the Application](#accessing-the-application)
7. [Practical Examples](#practical-examples)
8. [Architecture Overview](#architecture-overview)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Best Practices](#best-practices)
11. [Conclusion](#conclusion)

## Introduction
This guide walks you through setting up the Reimbursement Management system locally, covering prerequisites, installation steps for both backend and frontend, environment configuration, and practical examples to launch and verify the application. The system consists of:
- Backend: Node.js/Express API with MongoDB, JWT authentication, and business logic
- Frontend: React/Vite application with glassmorphism UI, 3D dashboards via Three.js, and state management

## Prerequisites
Before installing, ensure you have:
- Node.js 18 or higher installed on your machine
- MongoDB Atlas account or a local MongoDB instance
- API key for ExchangeRate-API (free tier available) for currency conversion
- Git (recommended) for cloning the repository

These requirements are essential for running the backend server, connecting to the database, and enabling currency conversion features.

**Section sources**
- [README.md:96-99](file://README.md#L96-L99)
- [QUICKSTART.md:183-212](file://QUICKSTART.md#L183-L212)

## Installation
Follow these step-by-step instructions to install both backend and frontend components.

### Backend Installation
1. Navigate to the backend directory
   - Windows: `cd "backend"`
2. Install dependencies
   - Run: `npm install`
3. Create and configure the environment file
   - Copy the example file: `copy .env.example .env`
   - Edit `.env` with your credentials (see Environment Configuration below)
4. Start the backend server
   - Development mode: `npm run dev`
   - Production mode: `npm start`

The backend uses Express, Mongoose for MongoDB, JWT for authentication, and includes security middleware (Helmet, CORS, rate limiting).

**Section sources**
- [QUICKSTART.md:5-51](file://QUICKSTART.md#L5-L51)
- [README.md:107-150](file://README.md#L107-L150)
- [backend/package.json:7-11](file://backend/package.json#L7-L11)

### Frontend Installation
1. Navigate to the frontend directory
   - Windows: `cd "frontend"`
2. Install dependencies
   - Run: `npm install`
3. Optional: Configure frontend API base URL
   - Create `.env.local` with: `VITE_API_URL=http://localhost:5000/api`
4. Start the frontend development server
   - Run: `npm run dev`

The frontend runs on Vite, uses React 18, and communicates with the backend API.

**Section sources**
- [QUICKSTART.md:55-72](file://QUICKSTART.md#L55-L72)
- [README.md:154-167](file://README.md#L154-L167)
- [frontend/package.json:6-10](file://frontend/package.json#L6-L10)

## Environment Configuration
Configure your environment variables for both backend and frontend to enable proper functionality.

### Backend .env Variables
Create a `.env` file in the backend root and set the following variables:
- PORT: Server port (default 5000)
- NODE_ENV: Environment mode (development/production)
- MONGODB_URI: MongoDB connection string
- JWT_SECRET: Secret key for JWT signing
- JWT_EXPIRE: Access token expiration
- JWT_REFRESH_EXPIRE: Refresh token expiration
- EXCHANGE_RATE_API_KEY: ExchangeRate-API key for currency conversion
- FRONTEND_URL: Allowed origin for CORS (default http://localhost:5173)
- RATE_LIMIT_WINDOW_MS: Time window for rate limiting
- RATE_LIMIT_MAX_REQUESTS: Maximum requests per window

These variables control server behavior, database connectivity, authentication, and API rate limits.

**Section sources**
- [backend/.env.example:1-28](file://backend/.env.example#L1-L28)
- [README.md:119-141](file://README.md#L119-L141)
- [backend/server.js:22-53](file://backend/server.js#L22-L53)

### Frontend .env Variables
Optionally create `.env.local` in the frontend root:
- VITE_API_URL: Base URL for API calls (default http://localhost:5000/api)

This ensures the frontend targets the correct backend endpoint during development.

**Section sources**
- [README.md:160-161](file://README.md#L160-L161)
- [frontend/src/services/api.js:3-4](file://frontend/src/services/api.js#L3-L4)

## Starting Development Servers
Launch both servers concurrently to run the full application locally.

### Backend Server
- Start in development mode: `npm run dev`
- The server listens on the port defined in `PORT` (default 5000)
- On successful startup, you will see a startup banner and a confirmation that MongoDB is connected

### Frontend Server
- Start in development mode: `npm run dev`
- The frontend serves on port 5173 by default
- If you changed the backend port, update the frontend proxy or environment variable accordingly

### Proxy Configuration
The frontend uses Vite’s proxy to forward API requests to the backend. By default, it targets port 4000. If your backend runs on a different port (e.g., 5000), update the proxy or environment variable to match.

**Section sources**
- [backend/server.js:66-77](file://backend/server.js#L66-L77)
- [frontend/vite.config.js:12-20](file://frontend/vite.config.js#L12-L20)
- [frontend/src/services/api.js:3-4](file://frontend/src/services/api.js#L3-L4)

## Accessing the Application
Once both servers are running:
- Backend health check: Open `http://localhost:5000/api/health` in your browser
- Frontend application: Visit `http://localhost:5173` in your browser

The frontend will automatically detect the backend connection and display a status banner indicating success or failure.

**Section sources**
- [TROUBLESHOOTING.md:49-61](file://TROUBLESHOOTING.md#L49-L61)
- [frontend/src/pages/Auth/Signup.jsx:20-37](file://frontend/src/pages/Auth/Signup.jsx#L20-L37)

## Practical Examples
Complete end-to-end setup and verification steps:

### Example: Full Local Setup
1. Backend setup
   - Navigate: `cd "backend"`
   - Install: `npm install`
   - Copy env: `copy .env.example .env`
   - Edit `.env` with your MongoDB URI, JWT secret, ExchangeRate-API key, and FRONTEND_URL
   - Start: `npm run dev`
2. Frontend setup
   - Navigate: `cd "frontend"`
   - Install: `npm install`
   - Optional: Create `.env.local` with `VITE_API_URL=http://localhost:5000/api`
   - Start: `npm run dev`
3. Verify
   - Backend: `http://localhost:5000/api/health`
   - Frontend: `http://localhost:5173`

### Example: Changing Ports
If port 5000 is in use:
- Backend: Change `PORT` in `.env` to another port (e.g., 5001)
- Frontend: Update the proxy target in `vite.config.js` or set `VITE_API_URL` to match the new backend port
- Restart both servers

**Section sources**
- [QUICKSTART.md:159-161](file://QUICKSTART.md#L159-L161)
- [TROUBLESHOOTING.md:223-241](file://TROUBLESHOOTING.md#L223-L241)

## Architecture Overview
The system follows a classic client-server architecture with a React frontend and an Express backend backed by MongoDB.

```mermaid
graph TB
subgraph "Frontend (React/Vite)"
FE["Frontend App<br/>Port 5173"]
end
subgraph "Backend (Express/MongoDB)"
BE["Express Server<br/>Port 5000"]
DB["MongoDB Database"]
end
FE --> |"HTTP Requests"| BE
BE --> |"Database Operations"| DB
```

**Diagram sources**
- [backend/server.js:66-77](file://backend/server.js#L66-L77)
- [frontend/vite.config.js:12-20](file://frontend/vite.config.js#L12-L20)

## Troubleshooting Guide
Common issues and solutions when setting up the system locally:

### Backend Issues
- MongoDB connection failed
  - Verify `MONGODB_URI` in `.env`
  - Ensure your MongoDB Atlas network access allows your IP
  - Confirm the database user has read/write permissions
- Port 5000 already in use
  - Change `PORT` in `.env` to another available port
  - Update the frontend proxy or environment variable to match
- Module not found errors
  - Run `npm install` again
  - Remove `node_modules` and reinstall if necessary

### Frontend Issues
- Cannot connect to backend
  - Ensure the backend server is running
  - Verify `VITE_API_URL` in `.env.local` matches the backend URL
  - Check CORS settings in the backend
- Unexpected proxy behavior
  - Confirm the proxy target in `vite.config.js` aligns with the backend port
- Browser cache problems
  - Hard refresh or clear cache and retry

### Authentication and Login
- Token errors
  - Clear browser localStorage and cookies
  - Try incognito/private browsing mode
- CORS errors
  - Ensure `FRONTEND_URL` in `.env` matches the frontend origin
  - Verify CORS middleware configuration in the backend

### Health Check and Diagnostics
- Use the built-in health endpoint: `http://localhost:5000/api/health`
- Inspect browser DevTools Network tab for request/response details
- Review backend terminal logs for detailed error messages

**Section sources**
- [TROUBLESHOOTING.md:3-341](file://TROUBLESHOOTING.md#L3-L341)
- [QUICKSTART.md:150-181](file://QUICKSTART.md#L150-L181)

## Best Practices
- Keep Node.js updated to version 18+ as required
- Use strong, random secrets for JWT and avoid exposing them in production
- Restrict MongoDB Atlas IP whitelist appropriately for development
- Use environment-specific `.env` files and never commit secrets to version control
- Leverage hot reload for rapid iteration (backend with nodemon, frontend with Vite)
- Use the health endpoint regularly to verify service availability

## Conclusion
You now have the complete setup to run the Reimbursement Management system locally. With the backend and frontend servers running, you can explore authentication, expense management, approvals, and analytics. If you encounter issues, use the troubleshooting guide and diagnostic steps to quickly resolve them. For production deployment, follow the deployment instructions in the main README.