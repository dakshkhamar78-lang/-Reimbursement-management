# System Architecture

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [backend/config/constants.js](file://backend/config/constants.js)
- [backend/models/User.js](file://backend/models/User.js)
- [backend/models/Expense.js](file://backend/models/Expense.js)
- [backend/models/ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [backend/services/ocrService.js](file://backend/services/ocrService.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [backend/controllers/expenseController.js](file://backend/controllers/expenseController.js)
- [backend/routes/index.js](file://backend/routes/index.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/store/index.js](file://frontend/src/store/index.js)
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
This document describes the architectural design of the Reimbursement Management system. It covers the high-level design with a React frontend, Express backend, and MongoDB database, along with specialized layers for 3D visualization, OCR processing, and state management. It also documents JWT authentication, multi-level approval workflows, real-time analytics, infrastructure requirements, scalability considerations, deployment topology, and cross-cutting concerns such as security, rate limiting, and performance optimization.

## Project Structure
The system is organized into two primary modules:
- Backend: Node.js/Express API with MongoDB persistence, JWT authentication, OCR, and business logic.
- Frontend: React application with Vite, Three.js for immersive 3D dashboards, Zustand for state management, and React Router for navigation.

```mermaid
graph TB
subgraph "Frontend (React)"
FE_App["App.jsx"]
FE_Router["React Router"]
FE_Stores["Zustand Stores"]
FE_3D["Three.js + @react-three/fiber"]
FE_API["Axios API Client"]
end
subgraph "Backend (Express)"
BE_Server["server.js"]
BE_Routes["Routes (auth/expenses/approvals/analytics)"]
BE_Controllers["Controllers"]
BE_Services["Services (OCR, Approval Engine, Currency)"]
BE_Middleware["Middleware (CORS, Rate Limit, Helmet, Mongo Sanitize)"]
BE_DB["MongoDB (Mongoose)"]
end
subgraph "External Services"
OCR["Tesseract.js (OCR)"]
Currency["exchangerate-api.com"]
end
FE_App --> FE_Router
FE_App --> FE_Stores
FE_App --> FE_3D
FE_App --> FE_API
FE_API --> BE_Server
BE_Server --> BE_Routes
BE_Routes --> BE_Controllers
BE_Controllers --> BE_Services
BE_Services --> BE_DB
BE_Services --> OCR
BE_Services --> Currency
BE_Server --> BE_Middleware
BE_Server --> BE_DB
```

**Diagram sources**
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)

**Section sources**
- [README.md:26-69](file://README.md#L26-L69)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)

## Core Components
- React Frontend (Vite): Provides glassmorphism UI, 3D dashboards via Three.js, routing, and state via Zustand.
- Express Backend: Implements JWT authentication, role-based access control, multi-level approval workflows, OCR receipt processing, currency conversion, and analytics.
- MongoDB Database: Stores Users, Companies, Expenses, ApprovalFlows, Roles, and related analytics data with optimized indexes.
- Third-party Integrations: Tesseract.js for OCR, exchangerate-api.com for currency conversion, and optional WebSocket for real-time updates.

Key technologies and their roles:
- Frontend: React 18, Vite, Three.js, Zustand, React Router, Axios, TailwindCSS, Framer Motion.
- Backend: Express.js, Mongoose, jsonwebtoken, bcryptjs, tesseract.js, axios, helmet, cors, rate limiting, compression, mongo-sanitize.

**Section sources**
- [README.md:71-93](file://README.md#L71-L93)
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)

## Architecture Overview
The system follows a client-server architecture with clear separation of concerns:
- Frontend handles UI, user interactions, 3D visualizations, and state management.
- Backend exposes RESTful APIs secured with JWT, manages business logic, and orchestrates external services.
- Database persists domain entities with indexes and aggregation-friendly schemas.
- Infrastructure supports local development and Vercel serverless deployment.

```mermaid
graph TB
Client["Browser (React App)"]
API["Express API (server.js)"]
AuthCtrl["authController.js"]
ExpenseCtrl["expenseController.js"]
Models["Mongoose Models (User, Expense, ApprovalFlow)"]
OCR["OCR Service (Tesseract.js)"]
CurrencyAPI["Currency Service (exchangerate-api.com)"]
DB["MongoDB"]
Client --> API
API --> AuthCtrl
API --> ExpenseCtrl
AuthCtrl --> Models
ExpenseCtrl --> Models
ExpenseCtrl --> OCR
ExpenseCtrl --> CurrencyAPI
Models --> DB
OCR --> DB
CurrencyAPI --> DB
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [backend/models/ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)

## Detailed Component Analysis

### Authentication and Authorization
- JWT-based authentication with access and refresh tokens.
- Role-based access control (RBAC) with permissions for Admin, Manager, and Employee.
- Protected routes enforced in the frontend using a ProtectedRoute wrapper.
- Backend middleware applies Helmet, CORS, rate limiting, compression, and mongo-sanitize.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express API"
participant AuthCtrl as "authController.js"
participant UserMD as "User Model"
participant JWT as "jsonwebtoken"
FE->>API : "POST /api/auth/login"
API->>AuthCtrl : "login()"
AuthCtrl->>UserMD : "findOne({ email }).select('+password')"
UserMD-->>AuthCtrl : "User doc"
AuthCtrl->>JWT : "generateToken(userId)"
AuthCtrl->>JWT : "generateRefreshToken(userId)"
AuthCtrl-->>API : "{ token, refreshToken }"
API-->>FE : "200 OK with tokens"
```

**Diagram sources**
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/models/User.js:87-90](file://backend/models/User.js#L87-L90)
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

**Section sources**
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [backend/server.js:28-53](file://backend/server.js#L28-L53)

### Expense Submission and OCR Processing
- Employees submit expenses; backend optionally converts currencies and initializes approval chains.
- Receipt uploads trigger OCR processing to extract merchant, date, total, and confidence.
- Extracted OCR data is stored alongside the receipt image URL.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express API"
participant ExpenseCtrl as "expenseController.js"
participant OCR as "ocrService.js"
participant ExpenseMD as "Expense Model"
participant DB as "MongoDB"
FE->>API : "POST /api/expenses"
API->>ExpenseCtrl : "createExpense()"
ExpenseCtrl->>ExpenseMD : "create({...})"
ExpenseCtrl->>DB : "save Expense"
FE->>API : "POST /api/expenses/ : id/receipt (multipart)"
API->>ExpenseCtrl : "uploadReceipt()"
ExpenseCtrl->>OCR : "processReceipt(imagePath)"
OCR-->>ExpenseCtrl : "parsedData {merchant,date,total,confidence}"
ExpenseCtrl->>ExpenseMD : "push receipt with ocrData"
ExpenseCtrl->>DB : "save Expense"
ExpenseCtrl-->>API : "{ message, ocrData }"
API-->>FE : "200 OK"
```

**Diagram sources**
- [backend/controllers/expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [backend/services/ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)
- [backend/models/Expense.js:46-128](file://backend/models/Expense.js#L46-L128)

**Section sources**
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

### Multi-Level Approval Workflows
- Approval flows define sequential, parallel, and conditional levels with role-based or specific approvers.
- Expenses initialize an approval chain based on matching flows and move through levels until approved or rejected.
- Conditional triggers support amount thresholds and category filters.

```mermaid
flowchart TD
Start(["Create Expense"]) --> MatchFlow["Find Matching Approval Flow"]
MatchFlow --> InitChain["Initialize Approval Chain"]
InitChain --> Level1["Approve Level 1"]
Level1 --> Decision{"Approved?"}
Decision --> |No| Reject["Reject Expense"]
Decision --> |Yes| NextLevel{"More Levels?"}
NextLevel --> |Yes| LevelN["Next Approver(s)"]
LevelN --> Decision
NextLevel --> |No| Approve["Mark Approved"]
Reject --> End(["End"])
Approve --> End
```

**Diagram sources**
- [backend/models/ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)
- [backend/models/Expense.js:151-200](file://backend/models/Expense.js#L151-L200)

**Section sources**
- [backend/models/ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)

### State Management with Zustand
- Centralized stores for authentication, expenses, approvals, analytics, users, and companies.
- Frontend components subscribe to stores for reactive UI updates and reduced prop drilling.

```mermaid
graph LR
StoreAuth["useAuthStore.js"] --> UIAuth["Auth Pages"]
StoreExpense["useExpenseStore.js"] --> UIExpense["Expense Pages"]
StoreApproval["useApprovalStore.js"] --> UIApproval["Approvals"]
StoreAnalytics["useAnalyticsStore.js"] --> UIAnalytics["Analytics"]
StoreUser["useUserStore.js"] --> UIDashboard["Dashboards"]
StoreCompany["useCompanyStore.js"] --> UIDashboard
```

**Diagram sources**
- [frontend/src/store/index.js:1-8](file://frontend/src/store/index.js#L1-L8)

**Section sources**
- [frontend/src/store/index.js:1-8](file://frontend/src/store/index.js#L1-L8)

### 3D Visualization Layer with Three.js
- Three.js scenes powered by @react-three/fiber and @react-three/drei enable immersive dashboards.
- Used for analytics visualizations and interactive elements to enhance user experience.

**Section sources**
- [README.md:17-24](file://README.md#L17-L24)
- [frontend/package.json:17-19](file://frontend/package.json#L17-L19)

### Real-Time Analytics
- Analytics endpoints provide dashboard metrics, category breakdowns, monthly trends, and employee performance.
- Analytics engine aggregates data from Expense and UserPerformance models.

**Section sources**
- [README.md:14](file://README.md#L14)
- [backend/controllers/expenseController.js:366-375](file://backend/controllers/expenseController.js#L366-L375)

## Dependency Analysis
The backend and frontend modules depend on shared constants and models, while external services handle OCR and currency conversion.

```mermaid
graph TB
FE_Pkg["frontend/package.json"]
BE_Pkg["backend/package.json"]
Constants["backend/config/constants.js"]
UserModel["backend/models/User.js"]
ExpenseModel["backend/models/Expense.js"]
FlowModel["backend/models/ApprovalFlow.js"]
AuthCtrl["backend/controllers/authController.js"]
ExpenseCtrl["backend/controllers/expenseController.js"]
OCR["backend/services/ocrService.js"]
Server["backend/server.js"]
Routes["backend/routes/index.js"]
FE_Pkg --> Server
BE_Pkg --> Server
Constants --> UserModel
Constants --> ExpenseModel
Constants --> FlowModel
AuthCtrl --> UserModel
ExpenseCtrl --> ExpenseModel
ExpenseCtrl --> FlowModel
ExpenseCtrl --> OCR
Server --> Routes
Routes --> AuthCtrl
Routes --> ExpenseCtrl
```

**Diagram sources**
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [backend/models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [backend/models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [backend/models/ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)

**Section sources**
- [backend/routes/index.js:1-29](file://backend/routes/index.js#L1-L29)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)

## Performance Considerations
- Backend optimizations:
  - Database indexing on frequently queried fields and compound indexes for Expense and User collections.
  - Query projection and lean queries for read-heavy endpoints.
  - Cursor-based pagination and configurable limits.
  - Optional Redis caching layer for hot data.
- Frontend optimizations:
  - Code splitting and lazy loading for routes.
  - React Query for server-state caching and background updates.
  - Image compression prior to upload.
  - Memoization of expensive computations and selective re-renders.

**Section sources**
- [README.md:282-296](file://README.md#L282-L296)
- [backend/models/Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [backend/models/User.js:73-74](file://backend/models/User.js#L73-L74)

## Troubleshooting Guide
Common issues and remedies:
- Backend connectivity: Use the health endpoint and verify environment variables for ports and URLs.
- Authentication failures: Confirm token presence and expiration; ensure refresh token flow is handled.
- File upload errors: Validate allowed MIME types and size limits; check disk storage permissions.
- CORS and rate limiting: Ensure FRONTEND_URL matches the origin and RATE_LIMIT configurations are appropriate.
- Database connection: Verify MONGODB_URI and network access; confirm indexes exist for performance.

**Section sources**
- [backend/server.js:15-77](file://backend/server.js#L15-L77)
- [frontend/src/services/api.js:98-116](file://frontend/src/services/api.js#L98-L116)
- [backend/controllers/expenseController.js:11-41](file://backend/controllers/expenseController.js#L11-L41)

## Conclusion
The Reimbursement Management system integrates a modern React frontend with a robust Express backend and MongoDB database. Specialized components for 3D visualization, OCR processing, and state management deliver a rich user experience. The system’s JWT-based authentication, RBAC, multi-level approval workflows, and analytics capabilities provide a comprehensive solution for enterprise expense management. With careful attention to security, rate limiting, and performance, the platform is well-positioned for scalable deployments on Vercel and similar environments.

## Appendices

### API Endpoint Reference
- Authentication: POST /api/auth/signup, POST /api/auth/login, GET /api/auth/me, PUT /api/auth/me, PUT /api/auth/change-password, POST /api/auth/refresh
- Expenses: GET /api/expenses, GET /api/expenses/:id, POST /api/expenses, PUT /api/expenses/:id, DELETE /api/expenses/:id, POST /api/expenses/:id/receipt, GET /api/expenses/categories
- Approvals: GET /api/approvals/pending, POST /api/approvals/:expenseId/decide, GET /api/approvals/:expenseId/history, POST /api/approvals/flows, GET /api/approvals/flows
- Analytics: GET /api/analytics/dashboard, GET /api/analytics/expenses/categories, GET /api/analytics/expenses/trends, GET /api/analytics/employees/performance, GET /api/analytics/full-report
- Companies: GET /api/companies/:id, PUT /api/companies/:id, GET /api/companies/:id/members, POST /api/companies/:id/invite
- Users: GET /api/users/:id, PUT /api/users/:id, GET /api/users/:id/expenses

**Section sources**
- [README.md:169-205](file://README.md#L169-L205)

### Technology Stack Integration Patterns
- Frontend-to-Backend: Axios client with interceptors for auth token injection and centralized error handling.
- Backend-to-Database: Mongoose ODM with schema-defined indexes and virtuals for computed fields.
- Backend-to-External Services: Tesseract.js for OCR and exchangerate-api.com for currency conversion.
- Security Middleware: Helmet, CORS, rate limiting, compression, and mongo-sanitize applied globally.

**Section sources**
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/server.js:28-53](file://backend/server.js#L28-L53)
- [backend/package.json:22-39](file://backend/package.json#L22-L39)
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)

### Infrastructure and Deployment Topology
- Local development: Vite for frontend, Node/Express for backend, MongoDB for persistence.
- Production deployment: Vercel serverless for backend and frontend; configure environment variables for production URLs and secrets.
- Scalability: Stateless backend functions, CDN-backed static assets, and horizontally scalable MongoDB clusters.

**Section sources**
- [README.md:246-261](file://README.md#L246-L261)
- [backend/server.js:65-77](file://backend/server.js#L65-L77)