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
- [backend/routes/index.js](file://backend/routes/index.js)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/Auth/Signup.jsx](file://frontend/src/pages/Auth/Signup.jsx)
- [frontend/src/hooks/useAuth.js](file://frontend/src/hooks/useAuth.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Environment Configuration](#environment-configuration)
5. [Development Servers](#development-servers)
6. [Project Structure Overview](#project-structure-overview)
7. [Initial Setup Verification](#initial-setup-verification)
8. [Quick Start Examples](#quick-start-examples)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Reimbursement Management SaaS platform locally. It covers prerequisites, installation steps for both backend and frontend, environment configuration, development server startup, project structure overview, initial verification, quick start examples, and troubleshooting tips.

## Prerequisites
- Node.js 18 or higher installed on your machine
- MongoDB Atlas account or a local MongoDB instance
- API key from exchangerate-api.com (free tier available)

These prerequisites are required to run the backend API server, connect to the database, and enable currency conversion features.

**Section sources**
- [README.md:96-99](file://README.md#L96-L99)

## Installation
Follow these steps to install both backend and frontend dependencies.

Backend installation:
- Navigate to the backend directory
- Install dependencies using npm
- Copy the environment example file to create .env

Frontend installation:
- Navigate to the frontend directory
- Install dependencies using npm
- Optionally create a local environment file for the API base URL

Note: The frontend defaults to connecting to port 4000 in its code, while the backend runs on port 5000 by default. You will need to align these during development.

**Section sources**
- [README.md:107-167](file://README.md#L107-L167)
- [QUICKSTART.md:5-72](file://QUICKSTART.md#L5-L72)

## Environment Configuration
Configure the backend environment variables using the provided example file. The backend expects the following variables:

- PORT: Server port (default 5000)
- NODE_ENV: Environment mode (development/production)
- MONGODB_URI: MongoDB connection string
- JWT_SECRET, JWT_EXPIRE, JWT_REFRESH_EXPIRE: JWT configuration
- EXCHANGE_RATE_API_KEY: exchangerate-api.com API key
- FRONTEND_URL: Origin of the frontend application
- RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS: Rate limiting configuration

Frontend configuration:
- VITE_API_URL: Base URL for API calls (defaults to localhost:4000 in code)
- Alternatively, configure a proxy in the frontend to forward /api requests to the backend

Important note: The frontend code currently targets port 4000, while the backend runs on port 5000 by default. Align these ports during development.

**Section sources**
- [backend/.env.example:1-28](file://backend/.env.example#L1-L28)
- [backend/server.js:22](file://backend/server.js#L22)
- [frontend/src/services/api.js:4](file://frontend/src/services/api.js#L4)
- [frontend/src/pages/Auth/Signup.jsx:90](file://frontend/src/pages/Auth/Signup.jsx#L90)
- [frontend/vite.config.js:14-19](file://frontend/vite.config.js#L14-L19)

## Development Servers
Start the backend and frontend servers as follows:

Backend:
- From the backend directory, run the development script to start the server on port 5000
- The server logs confirm successful startup and database connection

Frontend:
- From the frontend directory, run the development script to start the Vite dev server on port 5173
- The frontend proxies API requests to the backend (default target is port 4000 in code)

Alignment:
- To avoid CORS and connectivity issues, either:
  - Change the backend PORT to 4000 and update FRONTEND_URL accordingly, OR
  - Update the frontend proxy to target port 5000 and adjust the frontend API base URL

**Section sources**
- [backend/server.js:66-77](file://backend/server.js#L66-L77)
- [frontend/vite.config.js:12-20](file://frontend/vite.config.js#L12-L20)
- [frontend/src/services/api.js:4](file://frontend/src/services/api.js#L4)
- [frontend/src/pages/Auth/Signup.jsx:90](file://frontend/src/pages/Auth/Signup.jsx#L90)

## Project Structure Overview
The project consists of two primary directories:

- backend: Express-based API server with routes, controllers, services, models, middleware, and configuration
- frontend: React application built with Vite, featuring glassmorphism UI, 3D dashboards, and state management

Key backend components:
- server.js: Entry point that loads environment variables, connects to the database, applies middleware, mounts routes, and starts the HTTP server
- routes/index.js: Mounts sub-routes for authentication, expenses, approvals, analytics, companies, and users
- config/database.js: Handles MongoDB connection and logs connection status
- config/constants.js: Defines roles, statuses, approval flows, currencies, categories, and permissions

Key frontend components:
- vite.config.js: Development server configuration and proxy settings
- src/services/api.js: Axios client with interceptors, authentication token handling, and connection testing
- src/pages/Auth/Signup.jsx: Registration flow that validates inputs, checks backend connectivity, and submits to the backend
- src/hooks/useAuth.js: Authentication utilities and role checks

```mermaid
graph TB
subgraph "Backend"
A["server.js<br/>Express server"]
B["routes/index.js<br/>Route mounts"]
C["config/database.js<br/>MongoDB connect"]
D[".env.example<br/>Environment variables"]
end
subgraph "Frontend"
E["vite.config.js<br/>Dev server + proxy"]
F["src/services/api.js<br/>Axios client + interceptors"]
G["src/pages/Auth/Signup.jsx<br/>Signup flow"]
H["src/hooks/useAuth.js<br/>Auth utilities"]
end
A --> B
A --> C
A --> D
E --> F
F --> G
H --> G
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [frontend/src/pages/Auth/Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)

**Section sources**
- [README.md:43-69](file://README.md#L43-L69)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)

## Initial Setup Verification
Perform these checks to ensure your environment is ready:

Backend health:
- Access the health endpoint at http://localhost:5000/api/health in a browser or via curl
- Confirm a success response indicating the API is running

Database connection:
- Verify the backend logs show a successful MongoDB connection
- Ensure the MONGODB_URI is correct and network access is permitted

Frontend connectivity:
- Open the frontend at http://localhost:5173
- Confirm the frontend attempts to connect to the backend and displays appropriate status indicators
- If using port alignment, ensure the frontend proxy or API base URL matches the backend port

CORS configuration:
- Confirm the backend CORS middleware allows requests from the frontend origin
- Adjust FRONTEND_URL if you change the frontend port

**Section sources**
- [backend/routes/index.js:20-26](file://backend/routes/index.js#L20-L26)
- [backend/config/database.js:10](file://backend/config/database.js#L10)
- [frontend/src/pages/Auth/Signup.jsx:20-37](file://frontend/src/pages/Auth/Signup.jsx#L20-L37)
- [frontend/src/services/api.js:99-113](file://frontend/src/services/api.js#L99-L113)
- [backend/server.js:50-53](file://backend/server.js#L50-L53)

## Quick Start Examples
Complete your first registration and expense submission:

1. Create an admin account
- Open the frontend signup page
- Fill in the form with your details and company information
- Submit the form; upon success, you are redirected to the dashboard

2. Submit your first expense
- From the dashboard, navigate to the expense submission page
- Enter amount, currency, category, description, and date
- Submit the expense; it becomes pending approval

3. Test the approval workflow
- As a single-user environment, the system may auto-approve
- For multi-user scenarios, create an employee account, have them submit an expense, then approve it as an admin

Notes:
- The frontend signup flow targets port 4000 by default; align with your backend port during development
- Use the health endpoint to verify backend availability before attempting signups

**Section sources**
- [QUICKSTART.md:78-122](file://QUICKSTART.md#L78-L122)
- [frontend/src/pages/Auth/Signup.jsx:49-130](file://frontend/src/pages/Auth/Signup.jsx#L49-L130)

## Troubleshooting Guide
Common setup issues and solutions:

Backend server issues:
- MongoDB connection failures: Verify MONGODB_URI and network access; ensure the database user has proper permissions
- Port conflicts: Change PORT in the backend .env and update FRONTEND_URL accordingly
- Missing dependencies: Reinstall backend dependencies

Frontend connectivity issues:
- Cannot connect to backend: Ensure the backend is running and reachable; verify VITE_API_URL or proxy settings
- CORS errors: Confirm the backend CORS middleware includes the frontend origin
- Module not found errors: Reinstall frontend dependencies

Authentication and session issues:
- Token errors: Clear browser localStorage and cookies; retry in an incognito window

Additional diagnostics:
- Use the frontend’s connection test to detect backend reachability
- Inspect browser DevTools Network and Console tabs for detailed error messages
- Review backend terminal logs for request handling and validation feedback

**Section sources**
- [TROUBLESHOOTING.md:3-80](file://TROUBLESHOOTING.md#L3-L80)
- [TROUBLESHOOTING.md:205-253](file://TROUBLESHOOTING.md#L205-L253)
- [frontend/src/services/api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [frontend/src/pages/Auth/Signup.jsx:135-158](file://frontend/src/pages/Auth/Signup.jsx#L135-L158)

## Conclusion
You now have the essential steps to install, configure, and run the Reimbursement Management SaaS platform locally. Align backend and frontend ports, verify environment variables, and use the provided verification steps to ensure everything is working. Refer to the troubleshooting guide for resolving common issues and consult the quick start examples to create your first expense and complete an approval workflow.