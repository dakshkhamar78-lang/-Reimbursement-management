# High-Level Architecture Overview

<cite>
**Referenced Files in This Document**
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/config/constants.js](file://backend/config/constants.js)
- [backend/middleware/auth.js](file://backend/middleware/auth.js)
- [backend/routes/index.js](file://backend/routes/index.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [backend/models/User.js](file://backend/models/User.js)
- [frontend/src/main.jsx](file://frontend/src/main.jsx)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/hooks/useAuth.js](file://frontend/src/hooks/useAuth.js)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [backend/vercel.json](file://backend/vercel.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document presents a high-level system architecture overview for a SaaS reimbursement management platform. The system comprises:
- A React 18 frontend with modern UI libraries and optional Three.js 3D visualizations
- An Express.js backend API with robust middleware and security layers
- A MongoDB database powered by Mongoose for data persistence
- JWT-based authentication and authorization
- Deployment configurations for local development and Vercel serverless hosting

The architecture emphasizes separation of concerns, scalability, and maintainability while supporting real-time integrations and advanced analytics dashboards.

## Project Structure
The repository follows a clear frontend/backend split with modular backend design:
- Frontend: React 18 application built with Vite, using React Router for navigation, Zustand for state management, TanStack Query for caching, and optional Three.js for 3D visualizations.
- Backend: Express.js server with modular routes, controllers, services, middleware, and Mongoose models. It includes security middleware, rate limiting, sanitization, and health checks.

```mermaid
graph TB
subgraph "Frontend (React 18)"
FE_Main["main.jsx"]
FE_App["App.jsx"]
FE_Router["React Router"]
FE_Services["services/api.js"]
FE_Store["Zustand Stores"]
FE_Three["Three.js + @react-three/fiber"]
end
subgraph "Backend (Express.js)"
BE_Server["server.js"]
BE_Routes["routes/index.js"]
BE_Middleware["middleware/auth.js"]
BE_DB["config/database.js"]
BE_Models["models/User.js"]
BE_Constants["config/constants.js"]
end
subgraph "External Systems"
DB["MongoDB (Mongoose)"]
Vercel["Vercel Serverless"]
end
FE_App --> FE_Router
FE_App --> FE_Services
FE_App --> FE_Store
FE_App --> FE_Three
FE_Services --> BE_Server
BE_Server --> BE_Routes
BE_Server --> BE_Middleware
BE_Routes --> BE_DB
BE_DB --> DB
BE_Server --> Vercel
```

**Diagram sources**
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/vercel.json:1-19](file://backend/vercel.json#L1-L19)

**Section sources**
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)

## Core Components
- React 18 Frontend
  - Routing via React Router DOM
  - State management via Zustand stores
  - Data fetching via TanStack Query
  - Optional Three.js 3D visualizations for analytics
  - Axios-based API client with interceptors for auth and error handling
- Express.js Backend
  - Modular routes under /api
  - Authentication middleware with JWT verification
  - Authorization helpers for roles and permissions
  - Security middleware: Helmet, rate limiting, sanitization, CORS, compression
  - MongoDB connectivity via Mongoose
- Database
  - Mongoose models for Users, Companies, Expenses, Roles, and Analytics
  - Centralized constants for roles, statuses, currencies, and permissions
- Deployment
  - Vercel serverless configuration for backend API
  - Local development with Vite proxying API requests

**Section sources**
- [frontend/package.json:11-26](file://frontend/package.json#L11-L26)
- [backend/server.js:28-63](file://backend/server.js#L28-L63)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)

## Architecture Overview
The system enforces a clean separation between presentation and business logic:
- Frontend handles UI rendering, routing, state, and optional 3D visualizations.
- Backend exposes RESTful APIs secured with JWT and validated via middleware.
- Database persists domain entities with indexes optimized for common queries.
- Vercel deploys the backend as serverless functions, enabling scalable, low-latency API access.

```mermaid
graph TB
Client["Browser (React 18)"]
Router["React Router"]
Store["Zustand Stores"]
API["Axios Client (services/api.js)"]
AuthMW["JWT Middleware (middleware/auth.js)"]
Routes["Express Routes (/api/*)"]
Ctrl["Controllers (e.g., authController.js)"]
Svc["Services (authService, currencyService)"]
Models["Mongoose Models (User.js)"]
DB["MongoDB"]
Client --> Router
Client --> Store
Client --> API
API --> AuthMW
AuthMW --> Routes
Routes --> Ctrl
Ctrl --> Svc
Ctrl --> Models
Models --> DB
```

**Diagram sources**
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)

## Detailed Component Analysis

### Authentication Flow
The authentication flow integrates frontend state management, backend controllers, and JWT middleware.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Frontend as "Frontend (useAuth)"
participant API as "Axios Client"
participant AuthCtrl as "authController.js"
participant MW as "JWT Middleware"
participant DB as "MongoDB"
Browser->>Frontend : "User submits login form"
Frontend->>API : "POST /api/auth/login"
API->>AuthCtrl : "Dispatch login()"
AuthCtrl->>DB : "Find user by email"
DB-->>AuthCtrl : "User document (+password)"
AuthCtrl->>AuthCtrl : "Compare passwords"
AuthCtrl->>AuthCtrl : "Generate JWT tokens"
AuthCtrl-->>API : "Response with tokens"
API-->>Frontend : "Persist tokens in localStorage"
Frontend-->>Browser : "Redirect to dashboard"
Note over Browser,MW : "Subsequent requests include Authorization : Bearer token"
```

**Diagram sources**
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/services/api.js:14-38](file://frontend/src/services/api.js#L14-L38)
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/middleware/auth.js:5-48](file://backend/middleware/auth.js#L5-L48)

**Section sources**
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)

### Data Model: User
The User model encapsulates identity, role-based permissions, and company associations.

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string role
+ObjectId companyId
+ObjectId managerId
+number approvalLimit
+string department
+string avatar
+boolean isActive
+string[] permissions
+Date lastLogin
+comparePassword(candidatePassword) boolean
+findByCompany(companyId) User[]
}
class Company {
+string name
+string currency
+string country
}
User --> Company : "references"
```

**Diagram sources**
- [backend/models/User.js:5-105](file://backend/models/User.js#L5-L105)

**Section sources**
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)

### Frontend Routing and Protected Routes
The frontend defines public and protected routes with role-based access control.

```mermaid
flowchart TD
Start(["App Entry"]) --> CheckAuth["Check authentication state"]
CheckAuth --> IsAuth{"Is authenticated?"}
IsAuth --> |No| RedirectLogin["Redirect to /login"]
IsAuth --> |Yes| CheckRole["Check role requirements"]
CheckRole --> HasRole{"Allowed role?"}
HasRole --> |No| RedirectDashboard["Redirect to /dashboard"]
HasRole --> |Yes| RenderPage["Render requested page"]
RedirectLogin --> End(["Done"])
RedirectDashboard --> End
RenderPage --> End
```

**Diagram sources**
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

**Section sources**
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)

### Backend API Layering
The backend organizes concerns into routes, controllers, services, and middleware.

```mermaid
graph LR
Routes["routes/index.js"] --> AuthCtrl["controllers/authController.js"]
Routes --> OtherCtrls["controllers/*"]
AuthCtrl --> AuthSvc["services/authService.js"]
AuthCtrl --> CurrencySvc["services/currencyService.js"]
AuthCtrl --> Models["models/*.js"]
AuthCtrl --> MW["middleware/auth.js"]
MW --> DB["config/database.js"]
```

**Diagram sources**
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)

**Section sources**
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)

## Dependency Analysis
- Technology Stack
  - Frontend: React 18, React Router DOM, Zustand, TanStack Query, Axios, Three.js, Socket.IO client
  - Backend: Express.js, Mongoose, JWT, Helmet, rate limiting, sanitization, compression, CORS
  - Database: MongoDB
  - Dev/Build: Vite, Tailwind CSS, PostCSS
- External Dependencies
  - Authentication: jsonwebtoken, bcryptjs
  - Validation: express-validator
  - OCR/Currency: tesseract.js, axios
  - Email: nodemailer
- Deployment
  - Vercel serverless functions for backend API routing

```mermaid
graph TB
subgraph "Frontend"
R18["React 18"]
RR["React Router"]
ZS["Zustand"]
TQ["TanStack Query"]
AX["Axios"]
TH["Three.js"]
end
subgraph "Backend"
EX["Express.js"]
MG["Mongoose"]
JWT["jsonwebtoken"]
HV["helmet"]
RL["express-rate-limit"]
SM["express-mongo-sanitize"]
CP["compression"]
CR["cors"]
end
subgraph "Deployment"
VC["Vercel"]
end
R18 --> AX
RR --> AX
ZS --> AX
TQ --> AX
TH --> R18
AX --> EX
EX --> MG
EX --> JWT
EX --> HV
EX --> RL
EX --> SM
EX --> CP
EX --> CR
EX --> VC
```

**Diagram sources**
- [frontend/package.json:11-26](file://frontend/package.json#L11-L26)
- [backend/package.json:22-38](file://backend/package.json#L22-L38)
- [backend/vercel.json:1-19](file://backend/vercel.json#L1-L19)

**Section sources**
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [backend/vercel.json:1-19](file://backend/vercel.json#L1-L19)

## Performance Considerations
- Frontend
  - Code splitting and lazy loading reduce initial bundle size.
  - TanStack Query provides efficient caching and background updates.
  - Zustand minimizes re-renders by selecting only necessary slices.
- Backend
  - Compression middleware reduces payload sizes.
  - Rate limiting protects against abuse.
  - Sanitization and CORS improve security and prevent common attacks.
- Database
  - Indexes on frequently queried fields (e.g., company and role) improve query performance.
- Deployment
  - Vercel serverless functions scale automatically with traffic.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Frontend API Connectivity
  - Use the connection testing utility to verify backend availability.
  - Inspect request/response interceptors for detailed logs.
- Authentication Issues
  - Verify token presence and expiration; handle 401 responses by clearing stored tokens.
  - Confirm CORS settings align with frontend origin.
- Backend Health
  - Call the health endpoint to confirm API availability.
  - Review rate limit and security middleware logs.

**Section sources**
- [frontend/src/services/api.js:98-116](file://frontend/src/services/api.js#L98-L116)
- [frontend/src/services/api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [backend/server.js:59-63](file://backend/server.js#L59-L63)

## Conclusion
This architecture balances developer productivity with operational excellence. The React 18 frontend delivers a responsive, modular UI with optional 3D visualizations, while the Express.js backend ensures secure, scalable API operations backed by MongoDB. JWT authentication and robust middleware enforce access control and resilience. Vercel enables seamless deployment and automatic scaling, positioning the system for growth and reliability.