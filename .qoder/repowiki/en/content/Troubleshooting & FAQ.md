# Troubleshooting & FAQ

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [TROUBLESHOOTING.md](file://TROUBLESHOOTING.md)
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [backend/middleware/errorHandler.js](file://backend/middleware/errorHandler.js)
- [backend/middleware/auth.js](file://backend/middleware/auth.js)
- [backend/config/constants.js](file://backend/config/constants.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [backend/controllers/expenseController.js](file://backend/controllers/expenseController.js)
- [backend/controllers/approvalController.js](file://backend/controllers/approvalController.js)
- [backend/services/authService.js](file://backend/services/authService.js)
- [backend/services/ocrService.js](file://backend/services/ocrService.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/Auth/Signup.jsx](file://frontend/src/pages/Auth/Signup.jsx)
- [frontend/src/pages/Auth/Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [frontend/src/hooks/useAuth.js](file://frontend/src/hooks/useAuth.js)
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
This document provides a comprehensive Troubleshooting & FAQ guide for the Reimbursement Management system. It focuses on diagnosing and resolving common issues across the backend API, frontend application, database connectivity, authentication failures, OCR processing errors, and approval workflow problems. It also includes step-by-step diagnostic procedures, error code meanings, debugging approaches, and escalation resources.

## Project Structure
The system follows a clear separation of concerns:
- Backend: Node.js/Express API with MongoDB, JWT authentication, RBAC, OCR, and approval engine.
- Frontend: React/Vite application with glassmorphism UI, Three.js 3D visuals, and state management.
- Shared: Constants and enums define roles, statuses, currencies, and permissions.

```mermaid
graph TB
FE["Frontend (React + Vite)"] --> BE["Backend (Express + Node.js)"]
BE --> DB["MongoDB"]
BE --> OCR["Tesseract.js (OCR)"]
BE --> CUR["exchangerate-api.com (Currency)"]
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/services/currencyService.js:1-200](file://backend/services/currencyService.js#L1-L200)

**Section sources**
- [README.md:26-69](file://README.md#L26-L69)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)

## Core Components
- Authentication and Authorization: JWT-based with protected routes, role checks, and permission gates.
- Expense Management: Creation, retrieval, updates, deletion, and OCR receipt processing.
- Approval Workflow: Multi-level, configurable flows with initialization and decision processing.
- Error Handling: Centralized error handling for validation, cast, duplicate keys, and JWT errors.
- Frontend API Client: Axios-based client with interceptors for auth, timeouts, and user-friendly error messaging.

Key capabilities and endpoints are documented in the project’s API section.

**Section sources**
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/controllers/approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/middleware/errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [README.md:169-205](file://README.md#L169-L205)

## Architecture Overview
High-level flow from frontend to backend and external services:

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "Frontend"
participant API as "Express API"
participant AUTH as "Auth Middleware"
participant DB as "MongoDB"
participant OCR as "Tesseract.js"
participant CUR as "Exchange Rates API"
U->>FE : "Open app"
FE->>API : "GET /api/health"
API-->>FE : "200 OK"
U->>FE : "Login/Signup"
FE->>API : "POST /api/auth/*"
API->>AUTH : "Verify token / authorize"
AUTH->>DB : "Find user / validate role"
DB-->>AUTH : "User record"
AUTH-->>API : "Attach user"
API->>CUR : "Convert currency (optional)"
CUR-->>API : "Rate"
API->>DB : "Create/update docs"
DB-->>API : "Saved doc"
API-->>FE : "Response"
U->>FE : "Upload receipt"
FE->>API : "POST /api/expenses/ : id/receipt"
API->>OCR : "Process image"
OCR-->>API : "Parsed data"
API->>DB : "Save receipt + OCR"
DB-->>API : "Updated expense"
API-->>FE : "Success"
```

**Diagram sources**
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/services/currencyService.js:1-200](file://backend/services/currencyService.js#L1-L200)

## Detailed Component Analysis

### Authentication and Authorization
Common issues:
- Invalid/expired JWT token.
- Missing Authorization header.
- Role/permission mismatch.
- Validation errors during login/signup.

Diagnostic steps:
- Confirm token presence and validity in Authorization header.
- Verify user role and permissions align with the requested route.
- Review validation errors returned by the API.

```mermaid
flowchart TD
Start(["Auth Request"]) --> CheckHeader["Check Authorization Header"]
CheckHeader --> HasToken{"Has Bearer token?"}
HasToken --> |No| Err401["401 Not Authorized"]
HasToken --> |Yes| Verify["Verify JWT"]
Verify --> Valid{"Valid & User exists?"}
Valid --> |No| Err401b["401 Invalid/Expired token or user not found"]
Valid --> |Yes| Roles["Check Role/Permissions"]
Roles --> Allowed{"Allowed?"}
Allowed --> |No| Err403["403 Forbidden"]
Allowed --> |Yes| Next["Proceed to Controller"]
```

**Diagram sources**
- [backend/middleware/auth.js:6-74](file://backend/middleware/auth.js#L6-L74)
- [backend/services/authService.js:17-57](file://backend/services/authService.js#L17-L57)

**Section sources**
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/services/authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)

### Expense Management and OCR
Common issues:
- Missing required fields for expense creation.
- File upload errors or unsupported formats.
- OCR processing failures.
- Currency conversion errors.

Diagnostic steps:
- Validate all required fields are present.
- Confirm file type and size limits.
- Inspect OCR worker initialization and parsing logic.
- Check currency conversion API availability and keys.

```mermaid
flowchart TD
EStart(["Create Expense"]) --> Validate["Validate Fields"]
Validate --> Valid{"All fields present?"}
Valid --> |No| Err400a["400 Missing fields"]
Valid --> |Yes| Convert["Convert to company currency (if needed)"]
Convert --> ConvOK{"Conversion OK?"}
ConvOK --> |No| ErrCur["Currency conversion error"]
ConvOK --> |Yes| Save["Save Expense"]
Save --> Init["Initialize Approval Chain"]
Init --> Done(["201 Created"])
```

**Diagram sources**
- [backend/controllers/expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [backend/services/currencyService.js:1-200](file://backend/services/currencyService.js#L1-L200)

**Section sources**
- [backend/controllers/expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)

### Approval Workflow
Common issues:
- Pending approvals not visible.
- Decision processing errors.
- Workflow configuration problems.

Diagnostic steps:
- Retrieve pending approvals for the approver.
- Validate decision payload and comments.
- Inspect workflow definitions and triggers.

```mermaid
sequenceDiagram
participant M as "Manager/Admin"
participant API as "Approvals API"
participant ENG as "Approval Engine"
participant DB as "MongoDB"
M->>API : "GET /api/approvals/pending"
API->>ENG : "Get pending approvals"
ENG->>DB : "Query expenses"
DB-->>ENG : "Results"
ENG-->>API : "Pending list"
API-->>M : "200 OK"
M->>API : "POST /api/approvals/ : expenseId/decide"
API->>ENG : "Process decision"
ENG->>DB : "Update status"
DB-->>ENG : "Updated"
ENG-->>API : "Result"
API-->>M : "200 OK"
```

**Diagram sources**
- [backend/controllers/approvalController.js:6-54](file://backend/controllers/approvalController.js#L6-L54)
- [backend/services/approvalEngineService.js:1-200](file://backend/services/approvalEngineService.js#L1-L200)

**Section sources**
- [backend/controllers/approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)

### Frontend API Client and Connectivity
Common issues:
- Backend unreachable (ECONNREFUSED).
- CORS errors.
- Token expiration leading to redirect loops.
- Incorrect API base URL.

Diagnostic steps:
- Use the built-in connection tester.
- Inspect browser console for network errors.
- Verify VITE_API_URL and FRONTEND_URL alignment.

```mermaid
flowchart TD
FStart(["Frontend Boot"]) --> TestConn["Call /api/health"]
TestConn --> Reachable{"Reachable?"}
Reachable --> |No| NetErr["Network/CORS/Port error"]
Reachable --> |Yes| Auth["Attach Bearer token"]
Auth --> Req["Send API Request"]
Req --> Resp{"Response"}
Resp --> |401| ClearTokens["Clear tokens and redirect to login"]
Resp --> |Other| Handle["Handle per status"]
```

**Diagram sources**
- [frontend/src/services/api.js:98-116](file://frontend/src/services/api.js#L98-L116)
- [frontend/src/pages/Auth/Signup.jsx:20-37](file://frontend/src/pages/Auth/Signup.jsx#L20-L37)

**Section sources**
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [frontend/src/pages/Auth/Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)

## Dependency Analysis
External dependencies impacting reliability:
- Backend: Express, Mongoose, bcrypt, jsonwebtoken, tesseract.js, axios, rate limiting, sanitization, helmet, compression.
- Frontend: React, Axios, Zustand, Three.js, React Query, Socket.IO client.

```mermaid
graph LR
subgraph "Backend"
BE1["Express"]
BE2["Mongoose"]
BE3["jsonwebtoken"]
BE4["tesseract.js"]
BE5["rate-limit"]
BE6["helmet"]
BE7["compression"]
end
subgraph "Frontend"
FE1["Axios"]
FE2["Zustand"]
FE3["Three.js"]
FE4["React Query"]
end
BE1 --> BE2
BE1 --> BE3
BE1 --> BE4
BE1 --> BE5
BE1 --> BE6
BE1 --> BE7
FE1 --> BE1
FE2 --> BE1
FE3 --> BE1
FE4 --> BE1
```

**Diagram sources**
- [backend/package.json:22-38](file://backend/package.json#L22-L38)
- [frontend/package.json:11-26](file://frontend/package.json#L11-L26)

**Section sources**
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)

## Performance Considerations
- Backend: Enable compression, apply rate limiting, sanitize input, and optimize queries with projections and pagination.
- Frontend: Lazy-load components, memoize computations, and minimize re-renders.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Error Codes and Meanings
- 400 Bad Request: Validation errors, missing fields, duplicate entries, or malformed requests.
- 401 Unauthorized: Missing, invalid, or expired JWT token.
- 403 Forbidden: Insufficient role or permission to access the resource.
- 404 Not Found: Resource not found or route not mounted.
- 500 Internal Server Error: Unexpected server-side failure.

**Section sources**
- [backend/middleware/errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [backend/middleware/auth.js:15-47](file://backend/middleware/auth.js#L15-L47)

### Common Setup Problems and Solutions
- Backend not running on expected port:
  - Ensure the server starts on the configured port and logs the startup banner.
  - Check for port conflicts and kill the process if needed.
- CORS not enabled:
  - Confirm CORS middleware includes the frontend origin and credentials.
- Frontend pointing to wrong backend port:
  - Update VITE_API_URL to match backend port.
  - Ensure routes and endpoints match backend definitions.

**Section sources**
- [TROUBLESHOOTING.md:3-100](file://TROUBLESHOOTING.md#L3-L100)
- [backend/server.js:49-53](file://backend/server.js#L49-L53)
- [frontend/src/services/api.js:4-4](file://frontend/src/services/api.js#L4-L4)

### Database Connectivity Problems
- Symptoms: Startup fails, “MongoDB not connected,” or authentication errors.
- Steps:
  - Verify MONGODB_URI in environment variables.
  - Confirm cluster accessibility and credentials.
  - Check for firewall or network restrictions.

**Section sources**
- [TROUBLESHOOTING.md:256-270](file://TROUBLESHOOTING.md#L256-L270)
- [backend/server.js:18-19](file://backend/server.js#L18-L19)

### Authentication Failures
- Symptoms: 401 errors, “Invalid token,” or “User not found.”
- Steps:
  - Validate Authorization header format and token freshness.
  - Confirm user still exists and is active.
  - Check role and permission matrices.

**Section sources**
- [backend/middleware/auth.js:15-47](file://backend/middleware/auth.js#L15-L47)
- [backend/controllers/authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [backend/services/authService.js:17-24](file://backend/services/authService.js#L17-L24)

### OCR Processing Errors
- Symptoms: “Failed to process receipt image” or missing OCR data.
- Steps:
  - Ensure Tesseract worker initializes successfully.
  - Verify receipt image format and size.
  - Check filesystem write permissions for uploads.

**Section sources**
- [backend/controllers/expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [backend/services/ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

### Approval Workflow Issues
- Symptoms: Pending approvals not appearing or decisions failing.
- Steps:
  - Confirm user has approver role.
  - Validate decision payload and comments.
  - Inspect workflow definitions and triggers.

**Section sources**
- [backend/controllers/approvalController.js:6-54](file://backend/controllers/approvalController.js#L6-L54)
- [backend/config/constants.js:14-30](file://backend/config/constants.js#L14-L30)

### Backend API Testing
- Health check:
  - Use the included test page or curl to hit the health endpoint.
- Manual testing:
  - Use curl or Postman to send requests to authentication and expense endpoints.
- Logging:
  - Review backend terminal logs for request traces and error stacks.

**Section sources**
- [TROUBLESHOOTING.md:38-80](file://TROUBLESHOOTING.md#L38-L80)
- [backend/server.js:66-77](file://backend/server.js#L66-L77)

### Frontend Development Issues
- Symptoms: “Cannot connect to backend,” CORS errors, or blank screens.
- Steps:
  - Use the built-in connection tester.
  - Inspect browser console for network and CORS errors.
  - Verify VITE_API_URL and frontend origin.

**Section sources**
- [frontend/src/services/api.js:98-116](file://frontend/src/services/api.js#L98-L116)
- [frontend/src/pages/Auth/Signup.jsx:20-37](file://frontend/src/pages/Auth/Signup.jsx#L20-L37)

### Debugging Approaches
- Backend:
  - Enable development logs and review error stacks.
  - Use centralized error handler for consistent responses.
- Frontend:
  - Utilize request/response interceptors for detailed logging.
  - Clear tokens on 401 and redirect to login.

**Section sources**
- [backend/middleware/errorHandler.js:6-42](file://backend/middleware/errorHandler.js#L6-L42)
- [frontend/src/services/api.js:40-96](file://frontend/src/services/api.js#L40-L96)

### Step-by-Step Diagnostic Procedures
- Connection and Health:
  - Confirm backend is running and listening on the expected port.
  - Test health endpoint via browser or curl.
  - Verify CORS configuration and frontend origin.
- Authentication:
  - Validate token presence and correctness.
  - Check user existence and activation status.
- Expense and OCR:
  - Ensure required fields are present.
  - Confirm file upload constraints and OCR worker readiness.
- Approvals:
  - Verify approver permissions and workflow configuration.

**Section sources**
- [TROUBLESHOOTING.md:148-204](file://TROUBLESHOOTING.md#L148-L204)
- [backend/controllers/expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [backend/controllers/approvalController.js:6-54](file://backend/controllers/approvalController.js#L6-L54)

### Escalation and Community Support
- Gather environment details:
  - Backend status, port, MongoDB connectivity, and terminal logs.
  - Frontend URL, console errors, and network tab details.
- Provide reproducible test results and error messages.
- Contact support or open an issue with collected diagnostics.

**Section sources**
- [TROUBLESHOOTING.md:287-325](file://TROUBLESHOOTING.md#L287-L325)
- [README.md:309-314](file://README.md#L309-L314)

## Conclusion
By following the diagnostic procedures and leveraging the centralized error handling and logging patterns, most issues in the Reimbursement Management system can be quickly identified and resolved. For persistent problems, collect detailed logs and environment information, and escalate using the provided support channels.

## Appendices

### API Endpoint Quick Reference
- Authentication: POST /api/auth/signup, POST /api/auth/login, GET /api/auth/me, PUT /api/auth/me, PUT /api/auth/change-password
- Expenses: GET /api/expenses, GET /api/expenses/:id, POST /api/expenses, PUT /api/expenses/:id, DELETE /api/expenses/:id, POST /api/expenses/:id/receipt
- Approvals: GET /api/approvals/pending, POST /api/approvals/:expenseId/decide, GET /api/approvals/:expenseId/history, POST /api/approvals/flows, GET /api/approvals/flows
- Analytics: GET /api/analytics/dashboard, GET /api/analytics/expenses/categories, GET /api/analytics/expenses/trends, GET /api/analytics/employees/performance, GET /api/analytics/full-report
- Companies: GET /api/companies/:id, PUT /api/companies/:id, GET /api/companies/:id/members, POST /api/companies/:id/invite

**Section sources**
- [README.md:169-205](file://README.md#L169-L205)