# Feature Highlights

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [backend/services/authService.js](file://backend/services/authService.js)
- [backend/controllers/approvalController.js](file://backend/controllers/approvalController.js)
- [backend/services/approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [backend/controllers/expenseController.js](file://backend/controllers/expenseController.js)
- [backend/routes/index.js](file://backend/routes/index.js)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/pages/Dashboard/AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [frontend/src/pages/Analytics/Overview.jsx](file://frontend/src/pages/Analytics/Overview.jsx)
- [frontend/src/components/dashboard/StatsCard/StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
- [frontend/src/hooks/useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [frontend/src/services/analyticsService.js](file://frontend/src/services/analyticsService.js)
- [frontend/public/manifest.json](file://frontend/public/manifest.json)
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
This document presents a comprehensive feature overview of the Reimbursement Management platform. It explains the platform’s core capabilities—JWT authentication with refresh tokens, role-based access control (Admin, Manager, Employee), multi-level approval workflows, OCR receipt processing with Tesseract.js, currency conversion with real-time exchange rates, and a comprehensive analytics engine—alongside premium UI features such as glassmorphism design, Three.js 3D dashboard visualizations, responsive mobile interfaces, PWA support, form validation with React Hook Form + Zod, and smooth animations with Framer Motion. Practical integration patterns and example flows are included to help developers and product teams understand how features work together.

## Project Structure
The platform follows a modern full-stack architecture:
- Backend: Node.js/Express with MongoDB/Mongoose, JWT auth, rate limiting, sanitization, and security middleware.
- Frontend: React 18 with Vite, Three.js for immersive 3D dashboards, Zustand for state, React Router v6 for routing, TailwindCSS + glassmorphism styling, Framer Motion for animations, and React Hook Form + Zod for form validation.

```mermaid
graph TB
subgraph "Frontend (React)"
FE_App["App.jsx"]
FE_Routes["Routes & Protected Routes"]
FE_Components["Components<br/>Glassmorphism UI"]
FE_3D["Three.js 3D Dashboards"]
FE_PWA["PWA Manifest"]
end
subgraph "Backend (Express)"
BE_Server["server.js"]
BE_Routes["Routes"]
BE_Auth["Auth Controller"]
BE_Approval["Approval Controller"]
BE_Expense["Expense Controller"]
BE_Services["Services<br/>Auth/Currency/OCR/Approval"]
BE_DB["MongoDB"]
end
FE_App --> BE_Routes
BE_Routes --> BE_Server
BE_Server --> BE_DB
FE_Components --> FE_3D
FE_PWA --> FE_App
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js](file://backend/routes/index.js)
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)

**Section sources**
- [README.md:43-69](file://README.md#L43-L69)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)
- [backend/package.json:1-44](file://backend/package.json#L1-L44)

## Core Components
- JWT Authentication with Refresh Tokens: Implemented via jsonwebtoken with configurable expiry and refresh token generation. Controllers handle login, signup, profile retrieval, password changes, and token refresh.
- Role-Based Access Control (RBAC): Roles (Admin, Manager, Employee) with hierarchical permissions and protected routes enforcing role checks.
- Multi-Level Approval Workflows: Configurable approval flows with sequential and parallel levels, thresholds, and conditional rules; integrated into expense lifecycle.
- OCR Receipt Processing: Tesseract.js integration for automatic receipt parsing and metadata extraction.
- Currency Conversion: Real-time exchange rates via exchangerate-api.com with automatic conversion to company currency during expense creation.
- Analytics Engine: REST endpoints for dashboard metrics, category breakdowns, trends, and employee performance; front-end stores and hooks orchestrate data fetching and presentation.
- Premium UI: Glassmorphism design system, Three.js 3D visualizations, responsive layout, PWA support, React Hook Form + Zod validation, and Framer Motion animations.

**Section sources**
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/services/authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [backend/controllers/approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [backend/services/approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [frontend/src/pages/Analytics/Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)

## Architecture Overview
The system integrates a React frontend with an Express backend serving REST APIs and MongoDB for persistence. Three.js powers immersive dashboards, while Tesseract.js enables OCR on receipts. Real-time currency conversion is handled via an external exchange rate service.

```mermaid
graph TB
Browser["Browser"]
Router["React Router"]
AuthStore["Auth Store (Zustand)"]
API["Axios API Client"]
BE["Express Server"]
DB["MongoDB"]
Browser --> Router
Router --> AuthStore
Router --> API
API --> BE
BE --> DB
```

**Diagram sources**
- [frontend/src/App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)

## Detailed Component Analysis

### JWT Authentication and Refresh Tokens
- Token lifecycle: Access tokens and refresh tokens are generated on login/signup and validated on protected routes. The refresh endpoint accepts a refresh token and returns a new access token.
- Security middleware: Helmet, rate limiting, CORS, compression, and data sanitization are applied globally.
- Protected routes: Frontend enforces role-based navigation; backend enforces authentication and authorization.

```mermaid
sequenceDiagram
participant C as "Client"
participant A as "Auth Controller"
participant S as "Auth Service"
participant DB as "MongoDB"
C->>A : "POST /api/auth/login"
A->>DB : "Find user by email"
DB-->>A : "User record"
A->>A : "Verify password"
A->>S : "generateToken(userId)"
S-->>A : "Access token"
A->>S : "generateRefreshToken(userId)"
S-->>A : "Refresh token"
A-->>C : "{ token, refreshToken }"
```

**Diagram sources**
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/services/authService.js:5-15](file://backend/services/authService.js#L5-L15)

**Section sources**
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/controllers/authController.js:236-257](file://backend/controllers/authController.js#L236-L257)
- [backend/server.js:28-53](file://backend/server.js#L28-L53)
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

### Role-Based Access Control (RBAC)
- Roles and permissions: Admin, Manager, Employee with distinct permissions. Frontend protected routes restrict access based on user role; backend controllers enforce role-based filtering and authorization.
- Implementation pattern: Use a ProtectedRoute wrapper to guard pages and pass allowed roles to restrict access.

```mermaid
flowchart TD
Start(["Route Navigation"]) --> CheckAuth["Check Authentication"]
CheckAuth --> IsAuth{"Is Authenticated?"}
IsAuth --> |No| RedirectLogin["Redirect to Login"]
IsAuth --> |Yes| CheckRole["Check Allowed Roles"]
CheckRole --> HasRole{"Has Required Role?"}
HasRole --> |No| RedirectDashboard["Redirect to Dashboard"]
HasRole --> |Yes| RenderPage["Render Page"]
```

**Diagram sources**
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

**Section sources**
- [backend/services/authService.js:36-56](file://backend/services/authService.js#L36-L56)
- [frontend/src/App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

### Multi-Level Approval Workflows
- Workflow definition: Admins configure approval flows with levels, approver roles, and optional specific approvers. Conditional rules support amount/category thresholds.
- Lifecycle integration: On expense creation, the system initializes an approval chain based on the matching flow. Decisions move expenses forward or finalize upon completion.
- Parallel and threshold approvals: Levels can require a percentage of approvers to meet thresholds before advancing.

```mermaid
sequenceDiagram
participant E as "Expense Controller"
participant AE as "Approval Engine Service"
participant DB as "MongoDB"
E->>AE : "initializeApprovalChain(expense)"
AE->>DB : "Find matching ApprovalFlow"
DB-->>AE : "Flow config"
AE->>AE : "Build approval chain"
AE->>DB : "Save expense with approvalChain"
DB-->>AE : "OK"
AE-->>E : "{ initialized, flow, approvers }"
E-->>E : "Set currentApproverId"
```

**Diagram sources**
- [backend/controllers/expenseController.js:101-103](file://backend/controllers/expenseController.js#L101-L103)
- [backend/services/approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)

**Section sources**
- [backend/controllers/approvalController.js:72-114](file://backend/controllers/approvalController.js#L72-L114)
- [backend/services/approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)

### OCR Receipt Processing with Tesseract.js
- Upload and processing: Expenses support receipt uploads; the backend processes images/PDFs via Tesseract.js and enriches the expense with extracted merchant, date, total, and confidence.
- Integration pattern: Multer handles file uploads; OCR service extracts data; controller attaches results to the expense record.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant EC as "Expense Controller"
participant OCR as "OCR Service"
participant FS as "Filesystem"
FE->>EC : "POST /api/expenses/ : id/receipt (multipart)"
EC->>FS : "Save file"
EC->>OCR : "processReceipt(filePath)"
OCR-->>EC : "OCR data"
EC->>EC : "Attach OCR data to expense"
EC-->>FE : "{ message, ocrData }"
```

**Diagram sources**
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)

**Section sources**
- [backend/controllers/expenseController.js:11-41](file://backend/controllers/expenseController.js#L11-L41)
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)

### Currency Conversion with Real-Time Exchange Rates
- Conversion flow: On expense creation, if the submitted currency differs from the company currency, the backend converts amounts using the configured exchange rate provider and stores both converted and original values.
- Integration pattern: Currency service performs conversion; expense controller applies conversion and persists results.

```mermaid
flowchart TD
Start(["Create Expense"]) --> CheckCurrency["Compare expense currency with company currency"]
CheckCurrency --> |Same| SkipConv["Skip conversion"]
CheckCurrency --> |Different| CallAPI["Call currency conversion API"]
CallAPI --> SaveConverted["Save converted amount and rate"]
SkipConv --> SaveOriginal["Save original amount"]
SaveConverted --> InitApproval["Initialize approval chain"]
SaveOriginal --> InitApproval
InitApproval --> End(["Done"])
```

**Diagram sources**
- [backend/controllers/expenseController.js:61-82](file://backend/controllers/expenseController.js#L61-L82)

**Section sources**
- [backend/controllers/expenseController.js:61-82](file://backend/controllers/expenseController.js#L61-L82)

### Analytics Engine
- Backend endpoints: Dashboard metrics, category breakdowns, monthly trends, employee performance, and full reports.
- Frontend orchestration: Analytics service encapsulates API calls; useAnalytics hook exposes state and actions; StatsCard renders glassmorphism cards; Overview page structures the dashboard layout.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Hook as "useAnalytics"
participant Store as "Analytics Store"
participant API as "analyticsService"
participant BE as "Analytics Endpoints"
FE->>Hook : "fetchDashboard()"
Hook->>Store : "dispatch(fetchDashboard)"
Store->>API : "get('/analytics/dashboard')"
API->>BE : "GET /api/analytics/dashboard"
BE-->>API : "Metrics payload"
API-->>Store : "Metrics payload"
Store-->>Hook : "Update state"
Hook-->>FE : "dashboardMetrics"
```

**Diagram sources**
- [frontend/src/hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [frontend/src/services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [backend/controllers/analyticsController.js](file://backend/controllers/analyticsController.js)

**Section sources**
- [frontend/src/pages/Analytics/Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [frontend/src/components/dashboard/StatsCard/StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [frontend/src/hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [frontend/src/services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)

### Premium UI Features
- Glassmorphism design system: Custom glass panels, blur effects, and gradients for a premium look.
- Three.js 3D dashboards: Immersive visualizations and interactive elements for analytics.
- Responsive mobile-first design: TailwindCSS ensures compatibility across devices.
- PWA support: Web app manifest enables installable offline-capable experiences.
- Form validation: React Hook Form + Zod for type-safe, declarative validation.
- Animations: Framer Motion for smooth transitions and micro-interactions.

**Section sources**
- [README.md:206-225](file://README.md#L206-L225)
- [frontend/src/pages/Analytics/Overview.jsx:31-36](file://frontend/src/pages/Analytics/Overview.jsx#L31-L36)
- [frontend/public/manifest.json](file://frontend/public/manifest.json)
- [frontend/package.json:11-26](file://frontend/package.json#L11-L26)

## Dependency Analysis
- Backend dependencies include Express, Mongoose, bcryptjs, jsonwebtoken, tesseract.js, axios, rate limiting, sanitization, helmet, and compression.
- Frontend dependencies include React, React Router, Zustand, @react-three/fiber, @react-three/drei, three, framer-motion, react-hook-form, zod, and socket.io-client.

```mermaid
graph LR
subgraph "Backend"
Express["Express"]
Mongoose["Mongoose"]
JWT["jsonwebtoken"]
Bcrypt["bcryptjs"]
OCR["tesseract.js"]
Axios["axios"]
Rate["express-rate-limit"]
Sanit["express-mongo-sanitize"]
Helmet["helmet"]
Comp["compression"]
end
subgraph "Frontend"
React["React"]
Router["react-router-dom"]
Zustand["zustand"]
Three["three/@react-three/*"]
Motion["framer-motion"]
RHF["react-hook-form/zod"]
end
Express --> Mongoose
Express --> JWT
Express --> Bcrypt
Express --> OCR
Express --> Axios
Express --> Rate
Express --> Sanit
Express --> Helmet
Express --> Comp
React --> Router
React --> Zustand
React --> Three
React --> Motion
React --> RHF
```

**Diagram sources**
- [backend/package.json:22-38](file://backend/package.json#L22-L38)
- [frontend/package.json:11-26](file://frontend/package.json#L11-L26)

**Section sources**
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)

## Performance Considerations
- Backend: Indexing, lean queries, cursor-based pagination, and optional caching layers improve scalability.
- Frontend: Code splitting, lazy loading, React Query caching, image compression, and memoization reduce load times and enhance responsiveness.

**Section sources**
- [README.md:282-296](file://README.md#L282-L296)

## Troubleshooting Guide
- Authentication failures: Verify JWT secret, expiration, and refresh token handling in auth service and controllers.
- RBAC issues: Confirm role hierarchy and permission matrix; ensure protected routes pass allowed roles.
- Approval workflow errors: Validate flow configuration, level assignments, and decision processing logic.
- OCR processing: Ensure file upload limits and supported formats; confirm Tesseract.js availability and OCR service integration.
- Currency conversion: Check exchange rate API key and network connectivity; validate conversion logic on expense creation.
- Analytics data: Confirm API endpoints, query parameters, and store hydration; verify useAnalytics hook usage.

**Section sources**
- [backend/services/authService.js:17-24](file://backend/services/authService.js#L17-L24)
- [backend/controllers/authController.js:145-174](file://backend/controllers/authController.js#L145-L174)
- [backend/services/approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [backend/controllers/expenseController.js:61-82](file://backend/controllers/expenseController.js#L61-L82)
- [frontend/src/hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)

## Conclusion
The Reimbursement Management platform combines robust backend capabilities with a modern, visually engaging frontend. Its JWT-based authentication, RBAC, multi-level approval workflows, OCR processing, real-time currency conversion, and analytics engine provide a complete solution for enterprise expense management. The premium UI features, including glassmorphism design, Three.js 3D dashboards, PWA support, and smooth animations, deliver an exceptional user experience across devices.