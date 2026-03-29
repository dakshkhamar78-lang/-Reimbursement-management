# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [server.js](file://backend/server.js)
- [package.json](file://backend/package.json)
- [App.jsx](file://frontend/src/App.jsx)
- [constants.js](file://backend/config/constants.js)
- [authController.js](file://backend/controllers/authController.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [authService.js](file://backend/services/authService.js)
- [ocrService.js](file://backend/services/ocrService.js)
- [analyticsService.js](file://backend/services/analyticsService.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [Expense.js](file://backend/models/Expense.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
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
This document presents a comprehensive overview of the Reimbursement Management SaaS platform, a production-ready full-stack system designed to streamline expense submission, approval workflows, receipt processing, and real-time analytics. The platform integrates modern technologies to deliver a secure, scalable, and user-friendly solution for organizations of all sizes.

Key capabilities include:
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Multi-level approval workflows (sequential, parallel, conditional)
- OCR receipt processing powered by Tesseract.js
- Real-time analytics and performance insights
- Glassmorphism UI with immersive 3D dashboards
- Ready-to-deploy backend on Vercel serverless functions

The system is organized into a decoupled backend (Node.js/Express) and a modern frontend (React with Three.js), connected via RESTful APIs and state management.

**Section sources**
- [README.md:1-329](file://README.md#L1-L329)

## Project Structure
The repository follows a clear separation of concerns:
- backend: Express server, controllers, services, models, routes, middleware, and configuration
- frontend: React application with pages, components, hooks, services, stores, and styles
- Shared documentation and deployment artifacts

```mermaid
graph TB
subgraph "Backend"
A["server.js<br/>Express server"]
B["controllers/*<br/>Request handlers"]
C["services/*<br/>Business logic"]
D["models/*<br/>MongoDB schemas"]
E["routes/*<br/>API endpoints"]
F["middleware/*<br/>Security & error handling"]
G["config/*<br/>Constants & DB"]
end
subgraph "Frontend"
X["App.jsx<br/>Routing & guards"]
Y["pages/*<br/>Route pages"]
Z["services/*<br/>HTTP clients"]
W["store/*<br/>State management"]
end
X --> |REST| A
A --> B
B --> C
C --> D
A --> E
A --> F
A --> G
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)

**Section sources**
- [README.md:43-69](file://README.md#L43-L69)
- [server.js:18-63](file://backend/server.js#L18-L63)
- [App.jsx:31-105](file://frontend/src/App.jsx#L31-L105)

## Core Components
This section highlights the primary building blocks that enable the platform’s functionality.

- Authentication and Authorization
  - JWT-based login/signup with refresh tokens
  - RBAC with role hierarchy and permission checks
  - Protected routes and role-gated access in the frontend

- Expense Management
  - Full lifecycle: creation, editing, deletion, and retrieval
  - Automatic currency conversion and company currency alignment
  - Receipt upload and OCR parsing for merchant, date, and total

- Approval Workflows
  - Multi-level approval chains with sequential, parallel, and conditional logic
  - Dynamic flow selection based on triggers and conditions
  - Decision processing with progress tracking

- Analytics and Insights
  - Dashboard metrics, category breakdowns, monthly trends
  - Employee performance and approval rate analytics
  - Recent expenses and average approval time

- Frontend Experience
  - Glassmorphism UI with TailwindCSS
  - Three.js 3D dashboards and interactive elements
  - Zustand for lightweight state management

**Section sources**
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [expenseController.js:42-375](file://backend/controllers/expenseController.js#L42-L375)
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)

## Architecture Overview
The system employs a layered architecture:
- Presentation Layer: React frontend with protected routing and role-aware views
- Application Layer: Express controllers and services orchestrating business logic
- Domain Layer: Mongoose models encapsulating data and domain rules
- Infrastructure Layer: MongoDB for persistence, Tesseract.js for OCR, external currency API

```mermaid
graph TB
FE["React Frontend<br/>App.jsx, Pages, Hooks"] --> API["Express API<br/>server.js"]
API --> AUTH["Auth Controller<br/>authController.js"]
API --> EXP["Expense Controller<br/>expenseController.js"]
API --> APPR["Approval Controller<br/>approvalController.js"]
API --> ANA["Analytics Controller<br/>analyticsController.js"]
API --> SRV["Services<br/>authService.js, approvalEngineService.js, ocrService.js, analyticsService.js"]
SRV --> MODELS["Models<br/>Expense.js, ApprovalFlow.js"]
SRV --> DB["MongoDB"]
SRV --> OCR["Tesseract.js"]
SRV --> CUR["Currency API"]
```

**Diagram sources**
- [server.js:18-63](file://backend/server.js#L18-L63)
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [expenseController.js:42-375](file://backend/controllers/expenseController.js#L42-L375)
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)

## Detailed Component Analysis

### Authentication and Authorization
The authentication subsystem provides secure access with JWT and refresh tokens, while RBAC governs resource access based on user roles.

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant AuthCtrl as "authController.js"
participant AuthService as "authService.js"
participant User as "User Model"
participant DB as "MongoDB"
Client->>AuthCtrl : POST /api/auth/login
AuthCtrl->>User : findOne(email) + comparePassword()
User-->>AuthCtrl : Matched user or error
AuthCtrl->>AuthService : generateToken(), generateRefreshToken()
AuthService-->>AuthCtrl : Signed tokens
AuthCtrl-->>Client : {user, token, refreshToken}
Note over Client,AuthService : Token refresh flow
Client->>AuthCtrl : POST /api/auth/refresh
AuthCtrl->>AuthService : verifyToken()/generateToken()
AuthService-->>AuthCtrl : New access token
AuthCtrl-->>Client : {token}
```

**Diagram sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)

Key implementation details:
- Token generation and verification with configurable expiry
- Password comparison and hashing via bcryptjs
- Role hierarchy and permission matrix for access control
- Protected routes enforcing role-based navigation in the frontend

**Section sources**
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)

### Expense Management and Receipt OCR
The expense module supports full CRUD operations, currency conversion, and OCR-driven receipt parsing.

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant ExpCtrl as "expenseController.js"
participant CurSvc as "currencyService.js"
participant ApprEng as "approvalEngineService.js"
participant OCR as "ocrService.js"
participant DB as "MongoDB"
Client->>ExpCtrl : POST /api/expenses
ExpCtrl->>CurSvc : convertAmount(amount, from, to)
CurSvc-->>ExpCtrl : {convertedAmount, rate}
ExpCtrl->>ApprEng : initializeApprovalChain(expense)
ApprEng-->>ExpCtrl : {initialized, autoApproved?}
ExpCtrl-->>Client : {expense, approvalInitialized, autoApproved}
Client->>ExpCtrl : POST /api/expenses/ : id/receipt
ExpCtrl->>OCR : processReceipt(imagePath)
OCR-->>ExpCtrl : {merchant, date, total, confidence}
ExpCtrl->>DB : save receipt metadata
ExpCtrl-->>Client : {message, ocrData, receipt}
```

**Diagram sources**
- [expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

Implementation highlights:
- Currency conversion against company base currency using external API
- Approval chain initialization upon expense creation
- Receipt upload with validation and OCR extraction
- Structured receipt data stored alongside the expense record

**Section sources**
- [expenseController.js:42-375](file://backend/controllers/expenseController.js#L42-L375)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [Expense.js:4-212](file://backend/models/Expense.js#L4-L212)

### Multi-Level Approval Workflows
The approval engine supports configurable workflows with sequential, parallel, and conditional logic, enabling dynamic routing of expenses to approvers.

```mermaid
flowchart TD
Start(["Initialize Approval Chain"]) --> FindFlow["Find Matching Approval Flow"]
FindFlow --> Found{"Flow Found?"}
Found --> |No| AutoApprove["Auto-approve if no flow"]
Found --> |Yes| BuildChain["Build Approval Chain from Levels"]
BuildChain --> FirstAppr["Set First Approver as Current"]
FirstAppr --> WaitDecision["Await Decision"]
WaitDecision --> Decision{"Approved?"}
Decision --> |No| Reject["Reject Expense"]
Decision --> |Yes| NextLevel{"Next Level Approvers?"}
NextLevel --> |Yes| Activate["Activate Next Level Approvers"]
NextLevel --> |No| Finalize["Finalize: Approved"]
AutoApprove --> End(["End"])
Reject --> End
Activate --> WaitDecision
Finalize --> End
```

**Diagram sources**
- [approvalEngineService.js:8-169](file://backend/services/approvalEngineService.js#L8-L169)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)

Operational details:
- Dynamic flow selection based on triggers and conditions
- Parallel approvals with percentage thresholds
- Conditional logic evaluation for amount/category/hybrid rules
- Progress tracking and virtual fields for UI consumption

**Section sources**
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

### Real-Time Analytics
The analytics service aggregates data to provide actionable insights for managers and administrators.

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant AnaCtrl as "analyticsController.js"
participant AnaSvc as "analyticsService.js"
participant DB as "MongoDB"
Client->>AnaCtrl : GET /api/analytics/dashboard
AnaCtrl->>AnaSvc : getDashboardMetrics(companyId, dates)
AnaSvc->>DB : Aggregate expenses by status
DB-->>AnaSvc : Aggregation results
AnaSvc-->>AnaCtrl : {totals, counts, approvalRate}
AnaCtrl-->>Client : Metrics payload
Client->>AnaCtrl : GET /api/analytics/expenses/categories
AnaCtrl->>AnaSvc : getCategoryBreakdown(companyId, dates)
AnaSvc->>DB : Group by category
DB-->>AnaSvc : Breakdown data
AnaSvc-->>AnaCtrl : Category metrics
AnaCtrl-->>Client : Category report
```

**Diagram sources**
- [analyticsService.js:6-47](file://backend/services/analyticsService.js#L6-L47)
- [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

Capabilities:
- Dashboard metrics with totals, counts, and approval rates
- Category-wise spending breakdown and averages
- Monthly trends for expenses and approval rates
- Employee performance rankings and recent activity

**Section sources**
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [AdminDashboard.jsx:12-16](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L12-L16)

### Practical Examples and Public Interfaces
Common use cases with endpoint references:
- Submit an expense and receive immediate approval initialization
  - Endpoint: POST /api/expenses
  - Returns: created expense and approval status indicators
- Upload a receipt and extract structured data
  - Endpoint: POST /api/expenses/:id/receipt
  - Returns: OCR results and saved receipt metadata
- Approve or reject a pending expense
  - Endpoint: POST /api/approvals/:expenseId/decide
  - Parameters: decision ("approved" | "rejected"), optional comments
  - Returns: updated status and completion state
- View analytics dashboard
  - Endpoint: GET /api/analytics/dashboard
  - Returns: aggregated metrics for the selected period

Public interface summaries:
- Authentication
  - POST /api/auth/signup: Creates company and admin user, returns tokens
  - POST /api/auth/login: Authenticates user and returns tokens
  - GET /api/auth/me: Retrieves current user profile
  - PUT /api/auth/me: Updates profile
  - PUT /api/auth/change-password: Changes password
- Expenses
  - GET /api/expenses: Lists expenses filtered by role and query params
  - GET /api/expenses/:id: Retrieves expense details
  - POST /api/expenses: Creates expense with currency conversion and approval init
  - PUT /api/expenses/:id: Updates editable fields
  - DELETE /api/expenses/:id: Deletes expense
  - POST /api/expenses/:id/receipt: Uploads receipt and runs OCR
- Approvals
  - GET /api/approvals/pending: Lists pending approvals for current user
  - POST /api/approvals/:expenseId/decide: Processes approval decision
  - GET /api/approvals/:expenseId/history: Retrieves approval history
  - POST /api/approvals/flows: Creates approval workflow
  - GET /api/approvals/flows: Lists company workflows
- Analytics
  - GET /api/analytics/dashboard: Dashboard metrics
  - GET /api/analytics/expenses/categories: Category breakdown
  - GET /api/analytics/expenses/trends: Monthly trends
  - GET /api/analytics/employees/performance: Employee insights
  - GET /api/analytics/full-report: Complete analytics report

**Section sources**
- [README.md:169-199](file://README.md#L169-L199)
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [expenseController.js:42-375](file://backend/controllers/expenseController.js#L42-L375)
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)

## Dependency Analysis
The backend leverages a cohesive set of libraries for runtime, security, validation, OCR, and cloud deployment readiness.

```mermaid
graph TB
P["package.json"]
E["express"]
M["mongoose"]
B["bcryptjs"]
J["jsonwebtoken"]
T["tesseract.js"]
AX["axios"]
MU["multer"]
SL["serverless-http"]
RL["express-rate-limit"]
MS["express-mongo-sanitize"]
H["helmet"]
C["compression"]
P --> E
P --> M
P --> B
P --> J
P --> T
P --> AX
P --> MU
P --> SL
P --> RL
P --> MS
P --> H
P --> C
```

**Diagram sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

Observations:
- Express forms the core HTTP server with middleware for security and rate limiting
- Mongoose provides ODM for MongoDB with pre-defined indexes for performance
- Tesseract.js enables client-side OCR processing for receipts
- serverless-http prepares the backend for Vercel serverless deployment

**Section sources**
- [package.json:1-44](file://backend/package.json#L1-L44)
- [server.js:28-47](file://backend/server.js#L28-L47)

## Performance Considerations
- Backend
  - Database indexing on frequently queried fields (status, category, timestamps)
  - Query projection and lean queries for read-heavy endpoints
  - Cursor-based pagination for large datasets
  - Compression and rate limiting to reduce load
- Frontend
  - Code splitting and lazy-loaded routes for improved initial load
  - Zustand for efficient local state management
  - Memoization and optimized rendering for 3D dashboards

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures
  - Verify credentials and account activation status
  - Ensure JWT secret and expiry are configured correctly
- Expense creation errors
  - Confirm required fields and company currency alignment
  - Check currency API key and network connectivity
- Approval decision errors
  - Ensure the current approver is authorized and the level is pending
  - Validate percentage thresholds for parallel approvals
- OCR processing failures
  - Confirm supported file types and size limits
  - Check Tesseract worker initialization and cleanup

**Section sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

## Conclusion
The Reimbursement Management SaaS platform delivers a robust, production-ready solution for expense reimbursement with strong security, flexible approval workflows, intelligent receipt processing, and insightful analytics. Its modular architecture and clear separation of concerns facilitate maintainability, scalability, and rapid iteration.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoints Reference
- Authentication
  - POST /api/auth/signup
  - POST /api/auth/login
  - GET /api/auth/me
  - PUT /api/auth/me
  - PUT /api/auth/change-password
- Expenses
  - GET /api/expenses
  - GET /api/expenses/:id
  - POST /api/expenses
  - PUT /api/expenses/:id
  - DELETE /api/expenses/:id
  - POST /api/expenses/:id/receipt
- Approvals
  - GET /api/approvals/pending
  - POST /api/approvals/:expenseId/decide
  - GET /api/approvals/:expenseId/history
  - POST /api/approvals/flows
  - GET /api/approvals/flows
- Analytics
  - GET /api/analytics/dashboard
  - GET /api/analytics/expenses/categories
  - GET /api/analytics/expenses/trends
  - GET /api/analytics/employees/performance
  - GET /api/analytics/full-report

**Section sources**
- [README.md:169-199](file://README.md#L169-L199)