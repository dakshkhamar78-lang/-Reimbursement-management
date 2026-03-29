# Backend Architecture

<cite>
**Referenced Files in This Document**
- [server.js](file://backend/server.js)
- [api/index.js](file://backend/api/index.js)
- [config/database.js](file://backend/config/database.js)
- [config/constants.js](file://backend/config/constants.js)
- [routes/index.js](file://backend/routes/index.js)
- [routes/auth.js](file://backend/routes/auth.js)
- [middleware/auth.js](file://backend/middleware/auth.js)
- [middleware/errorHandler.js](file://backend/middleware/errorHandler.js)
- [controllers/authController.js](file://backend/controllers/authController.js)
- [services/authService.js](file://backend/services/authService.js)
- [services/analyticsService.js](file://backend/services/analyticsService.js)
- [models/User.js](file://backend/models/User.js)
- [models/Expense.js](file://backend/models/Expense.js)
- [package.json](file://backend/package.json)
- [vercel.json](file://backend/vercel.json)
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
This document describes the backend architecture of the Reimbursement Management system built with Express.js and Node.js. It explains the server initialization, middleware stack, routing structure, and the separation of concerns across controllers, services, and models. It also documents database connectivity with Mongoose, configuration and environment variable handling, request-response flow, error handling, security measures, RESTful API design, validation strategies, scalability and performance considerations, and deployment for serverless environments.

## Project Structure
The backend follows a layered MVC-style organization:
- Entry points: server.js for traditional Node.js runtime, api/index.js for Vercel serverless handler
- Configuration: database connection and shared constants
- Routing: modular route groups under routes/
- Controllers: request handlers per domain feature
- Services: business logic and cross-cutting concerns (authentication, analytics, OCR, currency)
- Middleware: security, sanitization, rate limiting, error handling
- Models: Mongoose schemas and methods

```mermaid
graph TB
subgraph "Entry Points"
S["server.js"]
A["api/index.js"]
end
subgraph "Config"
D["config/database.js"]
C["config/constants.js"]
end
subgraph "Routing"
RI["routes/index.js"]
RA["routes/auth.js"]
end
subgraph "Middleware"
MA["middleware/auth.js"]
ME["middleware/errorHandler.js"]
end
subgraph "Controllers"
CA["controllers/authController.js"]
end
subgraph "Services"
SA["services/authService.js"]
AN["services/analyticsService.js"]
end
subgraph "Models"
MU["models/User.js"]
ME2["models/Expense.js"]
end
S --> D
S --> RI
A --> D
A --> RI
RI --> RA
RA --> CA
CA --> SA
CA --> MU
CA --> ME2
CA --> C
SA --> C
AN --> ME2
AN --> MU
AN --> C
MA --> MU
MA --> SA
S --> MA
S --> ME
A --> ME
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [api/index.js:1-50](file://backend/api/index.js#L1-L50)
- [config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [routes/auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [middleware/errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [services/authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

**Section sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [api/index.js:1-50](file://backend/api/index.js#L1-L50)
- [routes/index.js:1-29](file://backend/routes/index.js#L1-L29)

## Core Components
- Server initialization and middleware stack:
  - Loads environment variables, connects to MongoDB, applies Helmet, rate limiting, body parsing, sanitization, compression, CORS, static uploads, mounts routes, and registers error handlers.
- Routing:
  - Centralized routes aggregator mounts feature-specific routers and exposes a health check endpoint.
- Authentication middleware:
  - Token extraction, verification, user population, role and permission checks, and request validation helpers.
- Controllers:
  - Feature-specific handlers (e.g., auth) encapsulate request handling, orchestrate services, and manage responses.
- Services:
  - Business logic (auth tokens, permissions, analytics aggregation).
- Models:
  - Mongoose schemas with indexes, virtuals, and methods for hashing passwords, comparisons, and domain operations.
- Configuration:
  - Constants for roles, statuses, currencies, categories, and permissions.

**Section sources**
- [server.js:15-63](file://backend/server.js#L15-L63)
- [routes/index.js:11-26](file://backend/routes/index.js#L11-L26)
- [middleware/auth.js:6-74](file://backend/middleware/auth.js#L6-L74)
- [controllers/authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [services/authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [models/User.js:77-90](file://backend/models/User.js#L77-L90)
- [config/constants.js:1-90](file://backend/config/constants.js#L1-L90)

## Architecture Overview
The system implements a layered architecture:
- Express app bootstraps middleware and routes
- Routes delegate to controllers
- Controllers call services for business logic
- Services interact with models and external integrations
- Models persist to MongoDB via Mongoose

```mermaid
graph TB
Client["Client"]
Express["Express App<br/>server.js"]
MWAuth["Auth Middleware<br/>middleware/auth.js"]
MWErr["Error Handlers<br/>middleware/errorHandler.js"]
Routes["Routes Aggregator<br/>routes/index.js"]
AuthRoute["Auth Routes<br/>routes/auth.js"]
Ctrl["Auth Controller<br/>controllers/authController.js"]
SvcAuth["Auth Service<br/>services/authService.js"]
SvcAnalytics["Analytics Service<br/>services/analyticsService.js"]
ModelUser["User Model<br/>models/User.js"]
ModelExpense["Expense Model<br/>models/Expense.js"]
DB["MongoDB via Mongoose"]
Client --> Express
Express --> MWAuth
Express --> MWErr
Express --> Routes
Routes --> AuthRoute
AuthRoute --> Ctrl
Ctrl --> SvcAuth
Ctrl --> ModelUser
Ctrl --> ModelExpense
SvcAnalytics --> ModelExpense
SvcAnalytics --> ModelUser
SvcAuth --> DB
ModelUser --> DB
ModelExpense --> DB
```

**Diagram sources**
- [server.js:21-63](file://backend/server.js#L21-L63)
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [middleware/errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [routes/auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [services/authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

## Detailed Component Analysis

### Server Initialization and Middleware Stack
- Environment loading and database connection are performed early.
- Security middleware includes Helmet and Mongo sanitize.
- Rate limiting is applied to the /api prefix.
- Body parsing supports large payloads and URL-encoded forms.
- Compression reduces response sizes.
- CORS allows configured origin with credentials.
- Static upload folder serves files.
- Routes mounted under /api.
- Global not-found and error handlers registered.

```mermaid
flowchart TD
Start(["App Start"]) --> Env["Load .env"]
Env --> DB["Connect to MongoDB"]
DB --> App["Initialize Express App"]
App --> Sec["Helmet"]
Sec --> RL["Rate Limit (/api)"]
RL --> Body["Body Parser JSON/URL-Encoded"]
Body --> San["Mongo Sanitize"]
San --> Compress["Compression"]
Compress --> Cors["CORS"]
Cors --> Static["Static uploads"]
Static --> Routes["Mount /api routes"]
Routes --> NotFound["404 Handler"]
NotFound --> ErrorHandler["Global Error Handler"]
ErrorHandler --> Listen["Listen on PORT"]
Listen --> End(["Ready"])
```

**Diagram sources**
- [server.js:15-77](file://backend/server.js#L15-L77)

**Section sources**
- [server.js:15-77](file://backend/server.js#L15-L77)

### Routing Structure and RESTful Design
- Central routes aggregator mounts feature routes and exposes a health endpoint.
- Auth routes define validation rules and map to controller actions.
- RESTful endpoints follow resource-based naming and HTTP verb semantics.

```mermaid
sequenceDiagram
participant Client as "Client"
participant App as "Express App"
participant Routes as "routes/index.js"
participant Auth as "routes/auth.js"
participant Ctrl as "controllers/authController.js"
Client->>App : "POST /api/auth/signup"
App->>Routes : "Forward to mounted routes"
Routes->>Auth : "Dispatch to auth router"
Auth->>Ctrl : "Call signup controller"
Ctrl-->>Client : "JSON response"
```

**Diagram sources**
- [routes/index.js:11-17](file://backend/routes/index.js#L11-L17)
- [routes/auth.js:24](file://backend/routes/auth.js#L24)
- [controllers/authController.js:11-86](file://backend/controllers/authController.js#L11-L86)

**Section sources**
- [routes/index.js:11-26](file://backend/routes/index.js#L11-L26)
- [routes/auth.js:8-29](file://backend/routes/auth.js#L8-L29)

### Authentication Controller and Service Layer
- Controller handles user registration, login, profile retrieval, updates, password changes, and token refresh.
- Service generates and verifies JWT tokens, computes role hierarchy, and checks permissions.
- Middleware enforces protection, role-based, and permission-based authorization, and validates requests.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Ctrl as "authController.js"
participant SvcAuth as "authService.js"
participant MW as "middleware/auth.js"
participant Model as "models/User.js"
Client->>Ctrl : "POST /api/auth/login"
Ctrl->>Model : "Find user by email"
Model-->>Ctrl : "User with password"
Ctrl->>SvcAuth : "Generate tokens"
SvcAuth-->>Ctrl : "Access/Refresh tokens"
Ctrl-->>Client : "Tokens and user data"
Client->>MW : "GET /api/auth/me (Bearer)"
MW->>SvcAuth : "Verify token"
SvcAuth-->>MW : "Decoded payload"
MW->>Model : "Populate user (no password)"
Model-->>MW : "User"
MW-->>Client : "User profile"
```

**Diagram sources**
- [controllers/authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [services/authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [middleware/auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [models/User.js:101-100](file://backend/models/User.js#L101-L100)

**Section sources**
- [controllers/authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [services/authService.js:6-57](file://backend/services/authService.js#L6-L57)
- [middleware/auth.js:6-100](file://backend/middleware/auth.js#L6-L100)
- [models/User.js:77-100](file://backend/models/User.js#L77-L100)

### Data Models and Schema Design
- User model includes indexing, password hashing pre-save hook, password comparison method, virtual fullName, and company-scoped queries.
- Expense model includes nested receipt schema, approval chain items, compound indexes, virtuals for needsApproval and approvalProgress, and methods to initialize and process approvals.

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string role
+ObjectId companyId
+Number approvalLimit
+string department
+string avatar
+boolean isActive
+comparePassword(candidatePassword) bool
+findByCompany(companyId) User[]
}
class Receipt {
+string imageUrl
+object ocrData
+date uploadedAt
}
class ApprovalChainItem {
+ObjectId approverId
+number level
+string status
+string comments
+date decidedAt
}
class Expense {
+ObjectId userId
+ObjectId companyId
+number amount
+string currency
+string category
+string description
+date date
+Receipt[] receipts
+string status
+ObjectId currentApproverId
+ApprovalChainItem[] approvalChain
+initializeApprovalChain(approvers) void
+processDecision(approverId, decision, comments) object
+findByCompanyAndStatus(companyId, status) Expense[]
}
Expense --> User : "references"
Expense --> Receipt : "contains"
Expense --> ApprovalChainItem : "contains"
```

**Diagram sources**
- [models/User.js:5-105](file://backend/models/User.js#L5-L105)
- [models/Expense.js:4-212](file://backend/models/Expense.js#L4-L212)

**Section sources**
- [models/User.js:5-105](file://backend/models/User.js#L5-L105)
- [models/Expense.js:46-212](file://backend/models/Expense.js#L46-L212)

### Analytics Service and Aggregation
- Analytics service performs aggregations for dashboard metrics, category breakdowns, monthly trends, employee performance, approval rate trends, recent expenses, and average approval time.
- Uses Mongoose aggregation pipeline and ObjectId conversion helpers.

```mermaid
flowchart TD
Start(["Analytics Request"]) --> Match["Filter by companyId and date range"]
Match --> Group["Group by status/category/month"]
Group --> Compute["Compute totals, counts, averages, rates"]
Compute --> Sort["Sort results"]
Sort --> Return["Return structured metrics"]
Return --> End(["Response"])
```

**Diagram sources**
- [services/analyticsService.js:7-198](file://backend/services/analyticsService.js#L7-L198)

**Section sources**
- [services/analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)

### Error Handling and Security Middleware
- Global error handler normalizes Mongoose cast errors, duplicates, validation errors, and JWT errors into appropriate HTTP responses.
- Not found middleware sets 404 for unmatched routes.
- Auth middleware protects routes, authorizes roles, checks permissions, and validates requests using express-validator.

```mermaid
flowchart TD
Req(["Incoming Request"]) --> Validate["Validate with express-validator"]
Validate --> Valid{"Validation OK?"}
Valid -- No --> Err400["Return 400 with field errors"]
Valid -- Yes --> Protect["JWT verification and user attach"]
Protect --> Authorized{"Authorized?"}
Authorized -- No --> Err401["Return 401"]
Authorized -- Yes --> Controller["Controller Action"]
Controller --> TryOK{"Success?"}
TryOK -- No --> Catch["Throw to global error handler"]
Catch --> Normalize["Normalize error type"]
Normalize --> Res["Send JSON error response"]
TryOK -- Yes --> Res
```

**Diagram sources**
- [middleware/errorHandler.js:2-43](file://backend/middleware/errorHandler.js#L2-L43)
- [middleware/auth.js:76-99](file://backend/middleware/auth.js#L76-L99)

**Section sources**
- [middleware/errorHandler.js:2-51](file://backend/middleware/errorHandler.js#L2-L51)
- [middleware/auth.js:6-100](file://backend/middleware/auth.js#L6-L100)

### Configuration and Environment Variables
- Environment variables are loaded via dotenv.
- Database connection reads MONGODB_URI.
- Security-related limits and CORS origin are configurable.
- JWT secret and expiry, refresh token expiry, and rate limit window/max are environment-driven.
- Vercel configuration defines serverless build and route mapping.

```mermaid
graph LR
ENV[".env"] --> DOTENV["dotenv.config()"]
DOTENV --> SERVER["server.js"]
DOTENV --> APIIDX["api/index.js"]
SERVER --> DBURI["MONGODB_URI"]
SERVER --> JWT["JWT_SECRET/JWT_EXPIRE/JWT_REFRESH_EXPIRE"]
SERVER --> RL["RATE_LIMIT_WINDOW_MS/RATE_LIMIT_MAX_REQUESTS"]
SERVER --> CORS["FRONTEND_URL"]
APIIDX --> DBURI
APIIDX --> JWT
APIIDX --> CORS
VERCEL["vercel.json"] --> ROUTE["/api/* -> api/index.js"]
```

**Diagram sources**
- [server.js:15-53](file://backend/server.js#L15-L53)
- [api/index.js:12-37](file://backend/api/index.js#L12-L37)
- [vercel.json:1-19](file://backend/vercel.json#L1-L19)

**Section sources**
- [server.js:15-53](file://backend/server.js#L15-L53)
- [api/index.js:12-37](file://backend/api/index.js#L12-L37)
- [vercel.json:1-19](file://backend/vercel.json#L1-19)

## Dependency Analysis
- Express app depends on middleware, routes, and error handlers.
- Controllers depend on services and models.
- Services depend on models and constants.
- Routes depend on controllers and middleware.
- Models depend on Mongoose and constants.

```mermaid
graph TB
Express["server.js"] --> Routes["routes/index.js"]
Express --> MWAuth["middleware/auth.js"]
Express --> MWErr["middleware/errorHandler.js"]
Routes --> AuthRoute["routes/auth.js"]
AuthRoute --> CtrlAuth["controllers/authController.js"]
CtrlAuth --> SvcAuth["services/authService.js"]
CtrlAuth --> SvcAnalytics["services/analyticsService.js"]
CtrlAuth --> ModelUser["models/User.js"]
CtrlAuth --> ModelExpense["models/Expense.js"]
SvcAuth --> Const["config/constants.js"]
SvcAnalytics --> Const
ModelUser --> Const
ModelExpense --> Const
```

**Diagram sources**
- [server.js:11-13](file://backend/server.js#L11-L13)
- [routes/index.js:2-7](file://backend/routes/index.js#L2-L7)
- [routes/auth.js:3](file://backend/routes/auth.js#L3)
- [controllers/authController.js:1-6](file://backend/controllers/authController.js#L1-L6)
- [services/authService.js:3](file://backend/services/authService.js#L3)
- [services/analyticsService.js:3](file://backend/services/analyticsService.js#L3)
- [models/User.js:3](file://backend/models/User.js#L3)
- [models/Expense.js:2](file://backend/models/Expense.js#L2)
- [config/constants.js:1](file://backend/config/constants.js#L1)

**Section sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

## Performance Considerations
- Use indexes on frequently queried fields (e.g., company, status, date) to optimize aggregations and lookups.
- Prefer aggregation pipelines for analytics to minimize round trips.
- Enable compression and sanitize inputs to reduce bandwidth and attack surface.
- Apply rate limiting to protect endpoints from abuse.
- Offload heavy OCR or currency conversions to dedicated services or queues.
- Use pagination for large lists and avoid returning unnecessary fields.

## Troubleshooting Guide
- 404 Not Found: Ensure routes are mounted under /api and the path matches the route definition.
- 401 Unauthorized: Verify Authorization header format and token validity; confirm user exists and is active.
- 403 Forbidden: Confirm user role and permissions align with route requirements.
- 400 Bad Request: Review validation errors returned by the validation middleware.
- Cast errors and duplicates: Normalize Mongoose errors in the global error handler.
- Database connection failures: Check MONGODB_URI and network access.

**Section sources**
- [middleware/errorHandler.js:9-36](file://backend/middleware/errorHandler.js#L9-L36)
- [middleware/auth.js:15-47](file://backend/middleware/auth.js#L15-L47)
- [middleware/auth.js:53-73](file://backend/middleware/auth.js#L53-L73)

## Conclusion
The backend employs a clean, modular architecture with clear separation of concerns. Express middleware secures and prepares requests, routes delegate to controllers, services encapsulate business logic, and models manage persistence. The design supports scalability through modular services, robust error handling, and serverless-friendly entry points. Adhering to RESTful principles and strong validation ensures predictable APIs suitable for both monolithic and serverless deployments.

## Appendices

### Deployment Considerations
- Traditional Node.js: Use the main entry defined in package.json to start the server.
- Vercel serverless: The api/index.js exports a handler compatible with @vercel/node; routes are mapped so /api/* targets the serverless function.

**Section sources**
- [package.json:5,8-10](file://backend/package.json#L5,L8-L10)
- [api/index.js:47-49](file://backend/api/index.js#L47-L49)
- [vercel.json:3-14](file://backend/vercel.json#L3-L14)