# System Architecture

<cite>
**Referenced Files in This Document**
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/config/constants.js](file://backend/config/constants.js)
- [backend/models/User.js](file://backend/models/User.js)
- [backend/models/Expense.js](file://backend/models/Expense.js)
- [backend/routes/index.js](file://backend/routes/index.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [backend/vercel.json](file://backend/vercel.json)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/hooks/useAuth.js](file://frontend/src/hooks/useAuth.js)
- [frontend/src/store/index.js](file://frontend/src/store/index.js)
- [frontend/src/pages/Dashboard/AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document describes the architecture of the Reimbursement Management system. It covers the high-level design of the React frontend with Three.js 3D visualizations, the Express.js backend API, and the MongoDB database. It also documents component interactions, data flows, integration patterns, and deployment topology. Cross-cutting concerns such as security, monitoring, and performance optimization are addressed, along with technology stacks, third-party dependencies, and version compatibility.

## Project Structure
The system is organized into two primary modules:
- Frontend: React application with routing, state management via Zustand, and optional Three.js 3D visualizations.
- Backend: Express.js server with modular routes, controllers, services, and Mongoose models backed by MongoDB.

```mermaid
graph TB
subgraph "Frontend (React)"
FE_App["App.jsx"]
FE_Routes["Protected Routes<br/>Public Routes"]
FE_Services["API Service (Axios)"]
FE_Store["Zustand Stores"]
FE_Hooks["Custom Hooks (useAuth)"]
FE_3D["Three.js 3D Visualizations"]
end
subgraph "Backend (Express.js)"
BE_Server["server.js"]
BE_Routes["routes/index.js"]
BE_DB["MongoDB via Mongoose"]
BE_Constants["constants.js"]
BE_Models["User.js<br/>Expense.js"]
BE_CORS["CORS + Helmet + Rate Limit"]
end
FE_App --> FE_Routes
FE_Routes --> FE_Services
FE_Services --> BE_Server
BE_Server --> BE_Routes
BE_Routes --> BE_Models
BE_Models --> BE_DB
FE_Store --- FE_Hooks
FE_3D -. optional visualization .-> FE_App
```

**Diagram sources**
- [frontend/src/App.jsx:31-105](file://frontend/src/App.jsx#L31-L105)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

**Section sources**
- [frontend/src/App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)

## Core Components
- Frontend
  - Routing and navigation with protected routes and role-based access.
  - State management using Zustand stores for authentication, expenses, approvals, analytics, users, and companies.
  - HTTP client built on Axios with interceptors for authentication and error handling.
  - Optional Three.js 3D visualizations integrated into dashboards and analytics pages.
- Backend
  - Express server with security middleware (Helmet, CORS, rate limiting, compression, sanitization).
  - Modular route organization under /api with dedicated controllers and services.
  - Mongoose models for User and Expense with indexes and virtuals for efficient querying.
  - Constants module defining roles, statuses, currencies, categories, and permissions.

**Section sources**
- [frontend/src/App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)
- [frontend/src/store/index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [frontend/src/services/api.js:14-96](file://frontend/src/services/api.js#L14-L96)
- [backend/server.js:28-53](file://backend/server.js#L28-L53)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

## Architecture Overview
The system follows a client-server pattern:
- The React frontend communicates with the backend via RESTful API calls.
- Authentication uses bearer tokens stored in local storage.
- The backend enforces role-based access control and applies security middleware.
- Data persistence is handled by MongoDB through Mongoose ODM.

```mermaid
graph TB
Client["Browser (React SPA)"]
Router["React Router"]
Store["Zustand Stores"]
API["Axios Interceptors"]
Express["Express Server"]
Sec["Security Middleware<br/>Helmet/CORS/Rate Limit/Compression/Sanitize"]
DB["MongoDB (Mongoose)"]
Client --> Router
Router --> Store
Store --> API
API --> Express
Express --> Sec
Sec --> DB
```

**Diagram sources**
- [frontend/src/App.jsx:31-105](file://frontend/src/App.jsx#L31-L105)
- [frontend/src/services/api.js:14-96](file://frontend/src/services/api.js#L14-L96)
- [backend/server.js:28-63](file://backend/server.js#L28-L63)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)

## Detailed Component Analysis

### Frontend Application Layer
- Routing and Navigation
  - Public routes for login and signup; protected routes gated by authentication and role checks.
  - Dynamic dashboard rendering based on user role.
- State Management
  - Centralized exports of Zustand stores for auth, expenses, approvals, analytics, users, and companies.
- HTTP Client
  - Axios instance configured with base URL, timeouts, and interceptors for auth headers and error handling.
- Optional 3D Visualizations
  - Three.js and Drei are included; intended for analytics and dashboard visualizations.

```mermaid
sequenceDiagram
participant U as "User"
participant R as "React Router"
participant S as "Zustand Store"
participant A as "Axios API"
participant E as "Express Server"
U->>R : Navigate to protected route
R->>S : Check isAuthenticated and role
alt Not authenticated
R-->>U : Redirect to /login
else Authenticated
R->>A : Fetch resource
A->>E : HTTP request with Authorization header
E-->>A : JSON response
A-->>S : Update store
S-->>R : Render component
R-->>U : Display page
end
```

**Diagram sources**
- [frontend/src/App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)
- [frontend/src/services/api.js:14-96](file://frontend/src/services/api.js#L14-L96)
- [backend/server.js:59-63](file://backend/server.js#L59-L63)

**Section sources**
- [frontend/src/App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)
- [frontend/src/store/index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [frontend/src/services/api.js:14-96](file://frontend/src/services/api.js#L14-L96)
- [frontend/src/pages/Dashboard/AdminDashboard.jsx:12-16](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L12-L16)

### Backend API Layer
- Server Initialization
  - Loads environment variables, connects to MongoDB, applies security and performance middleware, mounts routes, and handles errors.
- Route Organization
  - Central router mounts sub-routes for auth, expenses, approvals, analytics, companies, and users.
- Authentication Controller
  - Handles sign-up (auto-creating company and admin user), login, profile retrieval, updates, password changes, and token refresh.
- Security Middleware
  - Helmet hardens headers; CORS allows configured origin with credentials; rate limiting protects endpoints; compression reduces payload sizes; mongo-sanitize prevents NoSQL injection.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> Security["Apply Security Middleware"]
Security --> Sanitize["Data Sanitization"]
Sanitize --> RateLimit["Rate Limit Check"]
RateLimit --> CORS["CORS Validation"]
CORS --> MountRoutes["Mount /api Routes"]
MountRoutes --> Controller["Controller Logic"]
Controller --> ModelOps["Model Operations (Mongoose)"]
ModelOps --> DB["MongoDB"]
DB --> Response(["JSON Response"])
Response --> End(["End"])
```

**Diagram sources**
- [backend/server.js:28-63](file://backend/server.js#L28-L63)
- [backend/routes/index.js:11-17](file://backend/routes/index.js#L11-L17)
- [backend/controllers/authController.js:11-86](file://backend/controllers/authController.js#L11-L86)

**Section sources**
- [backend/server.js:15-77](file://backend/server.js#L15-L77)
- [backend/routes/index.js:11-26](file://backend/routes/index.js#L11-L26)
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)

### Data Models and Schema Design
- User Model
  - Fields for personal info, role, company reference, manager reference, permissions, and security-related fields.
  - Pre-save hashing of passwords and virtual for full name.
  - Indexes for company-role queries and timestamps.
- Expense Model
  - Receipts with OCR data, approval chain per approver, metadata, and payment tracking.
  - Compound indexes for efficient filtering by company/status/date.
  - Virtuals for approval progress and needs-approval checks.
  - Methods to initialize approval chain and process decisions.

```mermaid
erDiagram
USER {
ObjectId _id PK
string email
string password
string firstName
string lastName
string role
ObjectId companyId FK
ObjectId managerId FK
number approvalLimit
string department
string avatar
boolean isActive
array permissions
date lastLogin
string resetPasswordToken
date resetPasswordExpire
date_created
date_updated
}
COMPANY {
ObjectId _id PK
string name
string currency
string country
}
EXPENSE {
ObjectId _id PK
ObjectId userId FK
ObjectId companyId FK
ObjectId approvalFlowId FK
number amount
number originalAmount
string currency
string category
string subcategory
string description
date date
json receipts
string status
ObjectId currentApproverId FK
json approvalChain
number conversionRate
date approvedAt
json metadata
date paidAt
date_created
date_updated
}
USER ||--o{ EXPENSE : "submits"
COMPANY ||--o{ USER : "hosts"
COMPANY ||--o{ EXPENSE : "owns"
```

**Diagram sources**
- [backend/models/User.js:5-102](file://backend/models/User.js#L5-L102)
- [backend/models/Expense.js:46-209](file://backend/models/Expense.js#L46-L209)

**Section sources**
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

### Authentication and Authorization Flow
- JWT-based session tokens are issued upon successful login/signup.
- Frontend stores tokens in local storage and attaches Authorization headers to requests.
- Backend verifies tokens via middleware and enforces role-based access control in protected routes.
- Passwords are hashed using bcrypt before persisting.

```mermaid
sequenceDiagram
participant C as "Client"
participant A as "AuthController"
participant U as "User Model"
participant T as "Token Service"
C->>A : POST /api/auth/login
A->>U : Find user by email (+password)
U-->>A : User document
A->>A : Compare password
A->>T : Generate access/refresh tokens
T-->>A : Tokens
A-->>C : { user, token, refreshToken }
```

**Diagram sources**
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/models/User.js:87-90](file://backend/models/User.js#L87-L90)

**Section sources**
- [backend/controllers/authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [backend/models/User.js:76-90](file://backend/models/User.js#L76-L90)

## Dependency Analysis
- Technology Stack
  - Frontend: React 18, React Router DOM, Zustand, TanStack React Query, Three.js, Framer Motion, Axios, react-hook-form, Zod, Socket.IO client, date-fns.
  - Backend: Express, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors, express-validator, tesseract.js, axios, multer, serverless-http, express-rate-limit, express-mongo-sanitize, helmet, compression, nodemailer.
- Version Compatibility
  - Both frontend and backend use modern JavaScript features (ES modules, async/await).
  - Backend uses native ES module imports; frontend uses Vite with React and Tailwind.
- Third-Party Integrations
  - OCR via Tesseract.js for receipt parsing.
  - Email notifications via Nodemailer.
  - Serverless deployment via Vercel with a Node adapter.

```mermaid
graph LR
subgraph "Frontend Dependencies"
R["React"]
RR["React Router DOM"]
Z["Zustand"]
AQ["@tanstack/react-query"]
TH["Three.js + @react-three/fiber/@react-three/drei"]
AX["Axios"]
end
subgraph "Backend Dependencies"
EX["Express"]
MG["Mongoose"]
BC["bcryptjs"]
JT["jsonwebtoken"]
HL["helmet"]
RL["express-rate-limit"]
CS["compression"]
MS["express-mongo-sanitize"]
AXB["axios"]
TL["tesseract.js"]
NM["nodemailer"]
SL["serverless-http"]
end
R --> RR
R --> Z
R --> AQ
R --> TH
R --> AX
EX --> MG
EX --> HL
EX --> RL
EX --> CS
EX --> MS
EX --> AXB
EX --> TL
EX --> NM
EX --> SL
```

**Diagram sources**
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)
- [backend/package.json:22-39](file://backend/package.json#L22-L39)

**Section sources**
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)
- [backend/package.json:22-39](file://backend/package.json#L22-L39)

## Performance Considerations
- Frontend
  - Lazy loading of routes and components improves initial load performance.
  - Zustand provides lightweight, fast state updates compared to heavier solutions.
  - TanStack React Query can cache and invalidate server data efficiently.
- Backend
  - Compression middleware reduces payload sizes.
  - Rate limiting protects against abuse.
  - Mongoose indexes optimize frequent queries (company/status/date/category).
- Infrastructure
  - Serverless deployment on Vercel scales automatically with traffic.
  - Environment-specific configurations enable production hardening.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Frontend
  - Axios interceptors log request/response details and handle 401/403/404/500 errors, including token expiration and backend connectivity issues.
  - Local storage tokens are cleared on 401 to prevent stale sessions.
- Backend
  - Error handling middleware catches unhandled exceptions and returns structured responses.
  - Health check endpoint helps diagnose service availability.
- Common Issues
  - CORS errors: verify FRONTEND_URL matches the origin.
  - Rate limit exceeded: adjust RATE_LIMIT_WINDOW_MS and RATE_LIMIT_MAX_REQUESTS.
  - MongoDB connection failures: confirm MONGODB_URI and network access.

**Section sources**
- [frontend/src/services/api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [backend/server.js:61-63](file://backend/server.js#L61-L63)
- [backend/server.js:19-19](file://backend/server.js#L19-L19)

## Conclusion
The Reimbursement Management system is designed as a scalable, secure, and maintainable full-stack application. The React frontend leverages modern libraries and state management for a responsive UX, while the Express backend enforces robust security and efficient data access through Mongoose. The architecture supports serverless deployment and can be extended with advanced features like real-time updates and enhanced analytics.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Deployment Topology
- Serverless Deployment
  - Backend configured for Vercel with a Node builder and route rewrites to the API entrypoint.
  - Environment variables set for production mode.
- Frontend
  - Built with Vite; deploy to static hosting or Vercel for seamless integration.

```mermaid
graph TB
Vercel["Vercel Platform"]
API["server.js (Express)"]
NodeAdapter["@vercel/node"]
Routes["routes/index.js"]
Health["GET /api/health"]
Vercel --> NodeAdapter
NodeAdapter --> API
API --> Routes
Routes --> Health
```

**Diagram sources**
- [backend/vercel.json:1-19](file://backend/vercel.json#L1-L19)
- [backend/server.js:59-63](file://backend/server.js#L59-L63)
- [backend/routes/index.js:19-26](file://backend/routes/index.js#L19-L26)

### Security Controls
- Helmet secures HTTP headers.
- CORS restricts origins and enables credentials.
- Rate limiting throttles requests.
- Data sanitization prevents NoSQL injection.
- Passwords are hashed with bcrypt.
- JWT tokens are used for authentication.

**Section sources**
- [backend/server.js:28-47](file://backend/server.js#L28-L47)
- [backend/models/User.js:76-90](file://backend/models/User.js#L76-L90)

### Monitoring and Observability
- Frontend Axios interceptors log requests and errors for development diagnostics.
- Backend health check endpoint indicates service readiness.
- Consider adding structured logging, metrics, and tracing for production deployments.

**Section sources**
- [frontend/src/services/api.js:23-51](file://frontend/src/services/api.js#L23-L51)
- [backend/server.js:20-25](file://backend/server.js#L20-L25)
- [backend/routes/index.js:19-26](file://backend/routes/index.js#L19-L26)