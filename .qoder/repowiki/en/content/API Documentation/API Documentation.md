# API Documentation

<cite>
**Referenced Files in This Document**
- [server.js](file://backend/server.js)
- [api/index.js](file://backend/api/index.js)
- [routes/index.js](file://backend/routes/index.js)
- [routes/auth.js](file://backend/routes/auth.js)
- [routes/expenses.js](file://backend/routes/expenses.js)
- [routes/approvals.js](file://backend/routes/approvals.js)
- [routes/analytics.js](file://backend/routes/analytics.js)
- [routes/companies.js](file://backend/routes/companies.js)
- [routes/users.js](file://backend/routes/users.js)
- [controllers/authController.js](file://backend/controllers/authController.js)
- [controllers/expenseController.js](file://backend/controllers/expenseController.js)
- [controllers/approvalController.js](file://backend/controllers/approvalController.js)
- [controllers/analyticsController.js](file://backend/controllers/analyticsController.js)
- [controllers/companyController.js](file://backend/controllers/companyController.js)
- [controllers/userController.js](file://backend/controllers/userController.js)
- [middleware/auth.js](file://backend/middleware/auth.js)
- [middleware/errorHandler.js](file://backend/middleware/errorHandler.js)
- [services/authService.js](file://backend/services/authService.js)
- [services/approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [services/analyticsService.js](file://backend/services/analyticsService.js)
- [services/currencyService.js](file://backend/services/currencyService.js)
- [services/ocrService.js](file://backend/services/ocrService.js)
- [models/Company.js](file://backend/models/Company.js)
- [models/Expense.js](file://backend/models/Expense.js)
- [models/ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [models/ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [models/User.js](file://backend/models/User.js)
- [models/Role.js](file://backend/models/Role.js)
- [models/UserPerformance.js](file://backend/models/UserPerformance.js)
- [config/constants.js](file://backend/config/constants.js)
- [config/database.js](file://backend/config/database.js)
- [package.json](file://backend/package.json)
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
This document describes the Reimbursement Management RESTful API. It covers authentication, expense management, approval workflow, analytics, and company/user administration endpoints. It also documents HTTP methods, URL patterns, request/response schemas, authentication, error handling, security, rate limiting, versioning, and operational guidance.

## Project Structure
The backend is an Express.js application with modular routing, controllers, services, models, middleware, and configuration. The base URL for all API endpoints is /api. Health checks are exposed at GET /api/health.

```mermaid
graph TB
Client["Client"]
Server["Express Server<br/>server.js"]
RoutesIndex["Routes Index<br/>routes/index.js"]
AuthRoutes["Auth Routes<br/>routes/auth.js"]
ExpenseRoutes["Expense Routes<br/>routes/expenses.js"]
ApprovalRoutes["Approval Routes<br/>routes/approvals.js"]
AnalyticsRoutes["Analytics Routes<br/>routes/analytics.js"]
CompanyRoutes["Company Routes<br/>routes/companies.js"]
UserRoutes["User Routes<br/>routes/users.js"]
Client --> Server
Server --> RoutesIndex
RoutesIndex --> AuthRoutes
RoutesIndex --> ExpenseRoutes
RoutesIndex --> ApprovalRoutes
RoutesIndex --> AnalyticsRoutes
RoutesIndex --> CompanyRoutes
RoutesIndex --> UserRoutes
```

**Diagram sources**
- [server.js:58-59](file://backend/server.js#L58-L59)
- [routes/index.js:12-17](file://backend/routes/index.js#L12-L17)

**Section sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [routes/index.js:1-29](file://backend/routes/index.js#L1-L29)

## Core Components
- Authentication: JWT-based with refresh tokens, protected routes via middleware.
- Authorization: Role-based access control (admin, manager, employee).
- Data Validation: Express validator rules per endpoint.
- Error Handling: Centralized error handlers for 404 and general errors.
- Security: Helmet, rate limiting, data sanitization, compression, CORS.
- Media: Receipt uploads via Multer with OCR processing.

**Section sources**
- [middleware/auth.js](file://backend/middleware/auth.js)
- [middleware/errorHandler.js](file://backend/middleware/errorHandler.js)
- [server.js:28-53](file://backend/server.js#L28-L53)
- [routes/auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [routes/expenses.js:8-15](file://backend/routes/expenses.js#L8-L15)
- [routes/approvals.js:8-18](file://backend/routes/approvals.js#L8-L18)
- [routes/users.js:8-26](file://backend/routes/users.js#L8-L26)

## Architecture Overview
High-level API architecture with routing, middleware, controllers, services, and models.

```mermaid
graph TB
subgraph "Network"
C["Client"]
end
subgraph "Server"
MWAuth["Auth Middleware"]
MWError["Error Handlers"]
Routers["Route Modules"]
Controllers["Controllers"]
Services["Services"]
Models["Mongoose Models"]
end
C --> Routers
Routers --> MWAuth
MWAuth --> Controllers
Controllers --> Services
Services --> Models
Controllers --> MWError
MWError --> C
```

**Diagram sources**
- [server.js:58-63](file://backend/server.js#L58-L63)
- [routes/index.js:12-17](file://backend/routes/index.js#L12-L17)
- [controllers/expenseController.js:1-40](file://backend/controllers/expenseController.js#L1-L40)

## Detailed Component Analysis

### Authentication API
Endpoints for sign-up, login, profile retrieval, profile updates, password changes, and token refresh.

- POST /api/auth/signup
  - Purpose: Create a company and admin user.
  - Authentication: None.
  - Request body: email, password, firstName, lastName, companyName, country.
  - Response: user, company, token, refreshToken.
  - Validation: Email format, password length >= 8, non-empty names, 2-letter country code.
  - Errors: 400 missing fields, 400 user exists, 500 server error.

- POST /api/auth/login
  - Purpose: Authenticate user and issue tokens.
  - Authentication: None.
  - Request body: email, password.
  - Response: user, token, refreshToken.
  - Errors: 400 missing credentials, 401 invalid credentials, 403 deactivated account, 500 server error.

- GET /api/auth/me
  - Purpose: Retrieve current user profile.
  - Authentication: JWT required.
  - Response: user, company.
  - Errors: 404 user not found, 500 server error.

- PUT /api/auth/me
  - Purpose: Update profile (firstName, lastName, avatar).
  - Authentication: JWT required.
  - Response: updated user.
  - Errors: 500 server error.

- PUT /api/auth/change-password
  - Purpose: Change password with current password verification.
  - Authentication: JWT required.
  - Request body: currentPassword, newPassword.
  - Response: success message.
  - Errors: 400 missing passwords, 401 incorrect current password, 500 server error.

- POST /api/auth/refresh
  - Purpose: Issue a new access token using a refresh token.
  - Authentication: None.
  - Request body: refreshToken.
  - Response: token.
  - Errors: 400 missing refresh token, 500 server error.

Security and Protocol Notes
- Authentication: JWT bearer tokens; refresh tokens issued on login/signup.
- Rate Limiting: Applied to /api.
- CORS: Configured with FRONTEND_URL and credentials support.
- HTTPS: Recommended for production; Helmet enabled.

Common Use Cases
- New company onboarding: POST /api/auth/signup -> store tokens -> subsequent requests with Authorization: Bearer <token>.
- Session renewal: POST /api/auth/refresh when access token expires.

**Section sources**
- [routes/auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [controllers/authController.js:11-140](file://backend/controllers/authController.js#L11-L140)
- [controllers/authController.js:145-234](file://backend/controllers/authController.js#L145-L234)
- [controllers/authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

### Expense Management API
CRUD operations for expenses and receipt uploads with OCR processing.

- GET /api/expenses
  - Purpose: List expenses with role-based filtering and pagination.
  - Authentication: JWT required.
  - Query params: status, category, startDate, endDate, page, limit.
  - Response: expenses array, pagination metadata.
  - Access: Employee (own), Manager/ Admin (company).
  - Errors: 500 server error.

- GET /api/expenses/my
  - Purpose: List current user’s expenses.
  - Authentication: JWT required.
  - Query params: status, page, limit.
  - Response: expenses array, pagination metadata.
  - Errors: 500 server error.

- GET /api/expenses/categories
  - Purpose: Get available expense categories.
  - Authentication: JWT required.
  - Response: categories array.
  - Errors: 500 server error.

- GET /api/expenses/:id
  - Purpose: Get a single expense with approvers and company populated.
  - Authentication: JWT required.
  - Response: expense, approvalProgress, needsApproval.
  - Errors: 404 not found, 403 unauthorized, 500 server error.

- POST /api/expenses
  - Purpose: Create an expense; auto-initialize approval chain.
  - Authentication: JWT required.
  - Request body: amount, currency, category, description, date, originalAmount, metadata.
  - Response: expense, approvalInitialized, autoApproved.
  - Validation: amount > 0, 3-letter currency, non-empty category/description, valid ISO date.
  - Errors: 400 validation, 404 company not found, 500 server error.

- PUT /api/expenses/:id
  - Purpose: Update an expense (owner or admin).
  - Authentication: JWT required.
  - Request body: amount, category, description, date, metadata.
  - Constraints: Only editable when status is PENDING or NEEDS_REVISION.
  - Response: updated expense.
  - Errors: 404 not found, 403 unauthorized, 400 invalid state, 500 server error.

- DELETE /api/expenses/:id
  - Purpose: Delete an expense (owner or admin).
  - Authentication: JWT required.
  - Response: success message.
  - Errors: 404 not found, 403 unauthorized, 500 server error.

- POST /api/expenses/:id/receipt
  - Purpose: Upload receipt and process with OCR.
  - Authentication: JWT required.
  - Request: multipart/form-data with field receipt (image/PDF).
  - Response: message, ocrData, receipt metadata.
  - Errors: 400 no file, 404 not found, 500 server error.

Protocol-Specific Examples
- Upload receipt: multipart/form-data with key receipt; supported types: jpeg, jpg, png, pdf; max size ~5MB.
- Currency conversion: On creation, amounts are converted to company currency using service.

**Section sources**
- [routes/expenses.js:20-27](file://backend/routes/expenses.js#L20-L27)
- [controllers/expenseController.js:124-187](file://backend/controllers/expenseController.js#L124-L187)
- [controllers/expenseController.js:224-255](file://backend/controllers/expenseController.js#L224-L255)
- [controllers/expenseController.js:366-375](file://backend/controllers/expenseController.js#L366-L375)
- [controllers/expenseController.js:192-219](file://backend/controllers/expenseController.js#L192-L219)
- [controllers/expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [controllers/expenseController.js:303-338](file://backend/controllers/expenseController.js#L303-L338)
- [controllers/expenseController.js:343-364](file://backend/controllers/expenseController.js#L343-L364)
- [controllers/expenseController.js:260-298](file://backend/controllers/expenseController.js#L260-L298)

### Approval Workflow API
Multi-level approval decisions and workflow configuration.

- GET /api/approvals/pending
  - Purpose: List expenses requiring current user’s approval.
  - Authentication: JWT required; Manager/Admin.
  - Response: approvals array, count.
  - Errors: 500 server error.

- POST /api/approvals/:expenseId/decide
  - Purpose: Approve or reject an expense.
  - Authentication: JWT required; approver.
  - Request body: decision ("approved" | "rejected"), comments (optional).
  - Response: decision result from approval engine.
  - Errors: 400 invalid decision, 500 server error.

- GET /api/approvals/:expenseId/history
  - Purpose: Get approval history for an expense.
  - Authentication: JWT required.
  - Response: history.
  - Errors: 500 server error.

- POST /api/approvals/flows
  - Purpose: Create a new approval flow.
  - Authentication: JWT required; Admin.
  - Request body: name, type, levels, description, triggers, isDefault.
  - Response: flow.
  - Errors: 500 server error.

- GET /api/approvals/flows
  - Purpose: List company approval flows (Admin/Manager read).
  - Authentication: JWT required; Admin/Manager.
  - Response: flows array.
  - Errors: 500 server error.

- GET /api/approvals/flows/:id
  - Purpose: Get a single approval flow.
  - Authentication: JWT required.
  - Response: flow.
  - Errors: 404 not found, 500 server error.

- PUT /api/approvals/flows/:id
  - Purpose: Update an approval flow.
  - Authentication: JWT required; Admin.
  - Request body: name, type, levels, description, triggers, isDefault.
  - Response: flow.
  - Errors: 404 not found, 500 server error.

- DELETE /api/approvals/flows/:id
  - Purpose: Delete an approval flow (cannot delete default).
  - Authentication: JWT required; Admin.
  - Response: success message.
  - Errors: 404 not found, 400 cannot delete default, 500 server error.

- POST /api/approvals/flows/:id/set-default
  - Purpose: Set an approval flow as default.
  - Authentication: JWT required; Admin.
  - Response: flow, message.
  - Errors: 404 not found, 500 server error.

**Section sources**
- [routes/approvals.js:24-34](file://backend/routes/approvals.js#L24-L34)
- [controllers/approvalController.js:9-23](file://backend/controllers/approvalController.js#L9-L23)
- [controllers/approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [controllers/approvalController.js:59-70](file://backend/controllers/approvalController.js#L59-L70)
- [controllers/approvalController.js:75-96](file://backend/controllers/approvalController.js#L75-L96)
- [controllers/approvalController.js:101-114](file://backend/controllers/approvalController.js#L101-L114)
- [controllers/approvalController.js:119-135](file://backend/controllers/approvalController.js#L119-L135)
- [controllers/approvalController.js:140-161](file://backend/controllers/approvalController.js#L140-L161)
- [controllers/approvalController.js:166-188](file://backend/controllers/approvalController.js#L166-L188)
- [controllers/approvalController.js:193-215](file://backend/controllers/approvalController.js#L193-L215)

### Analytics API
Dashboard metrics, category breakdown, trends, performance, and reports.

- GET /api/analytics/dashboard
  - Purpose: Dashboard overview metrics.
  - Authentication: JWT required; Admin/Manager.
  - Query params: startDate, endDate (defaults to last 30 days).
  - Response: metrics.
  - Errors: 500 server error.

- GET /api/analytics/expenses/categories
  - Purpose: Category breakdown (last 6 months).
  - Authentication: JWT required; Admin/Manager.
  - Query params: startDate, endDate.
  - Response: breakdown.
  - Errors: 500 server error.

- GET /api/analytics/expenses/trends
  - Purpose: Monthly expense trends.
  - Authentication: JWT required; Admin/Manager.
  - Query params: months (default 6).
  - Response: trends.
  - Errors: 500 server error.

- GET /api/analytics/employees/performance
  - Purpose: Top employees by volume/count.
  - Authentication: JWT required; Admin/Manager.
  - Query params: limit (default 10).
  - Response: performance.
  - Errors: 500 server error.

- GET /api/analytics/approval-rates
  - Purpose: Approval rate trends.
  - Authentication: JWT required; Admin/Manager.
  - Query params: months (default 6).
  - Response: trends.
  - Errors: 500 server error.

- GET /api/analytics/recent-expenses
  - Purpose: Recent company expenses.
  - Authentication: JWT required; Admin/Manager.
  - Query params: limit (default 10).
  - Response: expenses.
  - Errors: 500 server error.

- GET /api/analytics/approval-time
  - Purpose: Average approval time.
  - Authentication: JWT required; Admin/Manager.
  - Query params: days (default 30).
  - Response: avgTime.
  - Errors: 500 server error.

- GET /api/analytics/full-report
  - Purpose: Comprehensive report (Admin).
  - Authentication: JWT required; Admin.
  - Query params: startDate, endDate, months (default 6).
  - Response: overview, categories, trends, employees, approvalRates, recent, approvalTime.
  - Errors: 500 server error.

- GET /api/analytics/departments
  - Purpose: Department-wise expense breakdown (Admin).
  - Authentication: JWT required; Admin.
  - Query params: startDate, endDate.
  - Response: breakdown array with totals and averages.
  - Errors: 500 server error.

**Section sources**
- [routes/analytics.js:11-20](file://backend/routes/analytics.js#L11-L20)
- [controllers/analyticsController.js:9-36](file://backend/controllers/analyticsController.js#L9-L36)
- [controllers/analyticsController.js:41-62](file://backend/controllers/analyticsController.js#L41-L62)
- [controllers/analyticsController.js:67-83](file://backend/controllers/analyticsController.js#L67-L83)
- [controllers/analyticsController.js:88-104](file://backend/controllers/analyticsController.js#L88-L104)
- [controllers/analyticsController.js:109-125](file://backend/controllers/analyticsController.js#L109-L125)
- [controllers/analyticsController.js:130-146](file://backend/controllers/analyticsController.js#L130-L146)
- [controllers/analyticsController.js:151-167](file://backend/controllers/analyticsController.js#L151-L167)
- [controllers/analyticsController.js:172-220](file://backend/controllers/analyticsController.js#L172-L220)
- [controllers/analyticsController.js:225-282](file://backend/controllers/analyticsController.js#L225-L282)

### Company/User Management API
Company details, member listing, invitations, roles, and user CRUD.

- GET /api/companies/:id
  - Purpose: Get company details.
  - Authentication: JWT required.
  - Response: company.
  - Errors: 404 not found, 500 server error.

- PUT /api/companies/:id
  - Purpose: Update company settings (Admin).
  - Authentication: JWT required; Admin.
  - Request body: name, logo, settings.
  - Response: company.
  - Errors: 404 not found, 500 server error.

- GET /api/companies/:id/members
  - Purpose: List active company members (Admin/Manager).
  - Authentication: JWT required; Admin/Manager.
  - Response: members array.
  - Errors: 500 server error.

- POST /api/companies/:id/invite
  - Purpose: Invite a new member (Admin).
  - Authentication: JWT required; Admin.
  - Request body: email, role.
  - Response: invitation info (placeholder).
  - Errors: 500 server error.

- POST /api/companies/roles
  - Purpose: Create a custom role (Admin).
  - Authentication: JWT required; Admin.
  - Request body: name, description, permissions, approvalLevel, color.
  - Response: role.
  - Errors: 500 server error.

- GET /api/companies/roles
  - Purpose: List company roles.
  - Authentication: JWT required.
  - Response: roles array.
  - Errors: 500 server error.

- GET /api/users
  - Purpose: List users with filters and pagination (Admin).
  - Authentication: JWT required; Admin.
  - Query params: role, department, isActive, page, limit, search.
  - Response: users array, pagination.
  - Errors: 500 server error.

- GET /api/users/stats
  - Purpose: User statistics (Admin).
  - Authentication: JWT required; Admin.
  - Response: counts by role, recent users.
  - Errors: 500 server error.

- POST /api/users/invite
  - Purpose: Create a pending user invitation (Admin).
  - Authentication: JWT required; Admin.
  - Request body: email, role, department.
  - Response: invite token and temp password placeholder.
  - Errors: 500 server error.

- POST /api/users
  - Purpose: Create a new user (Admin).
  - Authentication: JWT required; Admin.
  - Request body: email, password, firstName, lastName, role (optional), department (optional), managerId (optional), approvalLimit (optional).
  - Response: user.
  - Validation: email format, password length >= 8, required fields present.
  - Errors: 400 missing fields, 400 user exists, 500 server error.

- GET /api/users/:id
  - Purpose: Get a single user (Admin or self).
  - Authentication: JWT required.
  - Response: user.
  - Errors: 404 not found, 403 unauthorized, 500 server error.

- PUT /api/users/:id
  - Purpose: Update a user (Admin or self).
  - Authentication: JWT required.
  - Request body: firstName, lastName, department, managerId, approvalLimit, role (Admin), isActive (Admin).
  - Response: user.
  - Errors: 404 not found, 403 unauthorized, 500 server error.

- DELETE /api/users/:id
  - Purpose: Deactivate a user (Admin).
  - Authentication: JWT required; Admin.
  - Response: success message.
  - Errors: 404 not found, 403 unauthorized, 500 server error.

**Section sources**
- [routes/companies.js:10-15](file://backend/routes/companies.js#L10-L15)
- [controllers/companyController.js:8-23](file://backend/controllers/companyController.js#L8-L23)
- [controllers/companyController.js:28-49](file://backend/controllers/companyController.js#L28-L49)
- [controllers/companyController.js:54-70](file://backend/controllers/companyController.js#L54-L70)
- [controllers/companyController.js:75-102](file://backend/controllers/companyController.js#L75-L102)
- [controllers/companyController.js:107-127](file://backend/controllers/companyController.js#L107-L127)
- [controllers/companyController.js:132-143](file://backend/controllers/companyController.js#L132-L143)
- [routes/users.js:32-38](file://backend/routes/users.js#L32-L38)
- [controllers/userController.js:9-64](file://backend/controllers/userController.js#L9-L64)
- [controllers/userController.js:231-263](file://backend/controllers/userController.js#L231-L263)
- [controllers/userController.js:268-322](file://backend/controllers/userController.js#L268-L322)
- [controllers/userController.js:99-149](file://backend/controllers/userController.js#L99-L149)
- [controllers/userController.js:162-195](file://backend/controllers/userController.js#L162-L195)
- [controllers/userController.js:200-226](file://backend/controllers/userController.js#L200-L226)

## Dependency Analysis
Key runtime dependencies include Express, Mongoose, bcrypt, JWT, helmet, compression, rate-limit, sanitize, cors, multer, tesseract.js, axios, nodemailer, and dotenv.

```mermaid
graph TB
Pkg["package.json"]
Express["express"]
Mongoose["mongoose"]
JWT["jsonwebtoken"]
Bcrypt["bcryptjs"]
Helmet["helmet"]
Compress["compression"]
RateLimit["express-rate-limit"]
Sanitize["express-mongo-sanitize"]
CORS["cors"]
Multer["multer"]
Tesseract["tesseract.js"]
Axios["axios"]
Nodemailer["nodemailer"]
Dotenv["dotenv"]
Pkg --> Express
Pkg --> Mongoose
Pkg --> JWT
Pkg --> Bcrypt
Pkg --> Helmet
Pkg --> Compress
Pkg --> RateLimit
Pkg --> Sanitize
Pkg --> CORS
Pkg --> Multer
Pkg --> Tesseract
Pkg --> Axios
Pkg --> Nodemailer
Pkg --> Dotenv
```

**Diagram sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

**Section sources**
- [package.json:1-44](file://backend/package.json#L1-L44)

## Performance Considerations
- Pagination: Use page and limit query parameters on list endpoints to avoid large payloads.
- Filtering: Apply filters (status, category, dates) to reduce dataset sizes.
- Compression: Gzip compression is enabled; ensure clients accept compressed responses.
- Uploads: Receipts limited to ~5MB; consider chunked uploads for larger files if needed.
- Caching: Implement application-level caching for frequently accessed reports (e.g., dashboard) to reduce DB load.
- Database Indexes: Ensure appropriate indexes on Expense.userId, Expense.companyId, Expense.status, and User.companyId for optimal query performance.
- Bulk Operations: Prefer batch endpoints where available (e.g., analytics full-report aggregates multiple metrics).

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures:
  - 401 Invalid credentials or 403 Account is deactivated: Verify email/password and account status.
  - 401 Current password is incorrect: Confirm current password before changing.
- Authorization failures:
  - 403 Not authorized to view/update/delete resource: Ensure correct role and ownership.
- Validation errors:
  - 400 Missing required fields or validation messages: Check request payload against endpoint specs.
- Rate limiting:
  - 429 Too many requests from this IP: Back off and retry later; adjust RATE_LIMIT_WINDOW_MS and RATE_LIMIT_MAX_REQUESTS as needed.
- Upload errors:
  - 400 No file uploaded or unsupported file type: Ensure multipart/form-data with allowed extensions and size limits.
- Server errors:
  - 5xx responses: Inspect server logs and stack traces for underlying causes.

Monitoring and Debugging:
- Enable logging in development; inspect server logs for detailed error traces.
- Use health check endpoint GET /api/health for basic uptime verification.
- Instrument controllers to log request IDs and key steps for correlation.

**Section sources**
- [server.js:32-37](file://backend/server.js#L32-L37)
- [controllers/authController.js:96-115](file://backend/controllers/authController.js#L96-L115)
- [controllers/expenseController.js:262-264](file://backend/controllers/expenseController.js#L262-L264)
- [controllers/analyticsController.js:174-200](file://backend/controllers/analyticsController.js#L174-L200)

## Conclusion
The Reimbursement Management API provides a comprehensive set of endpoints for authentication, expense management, approvals, analytics, and administration. It emphasizes security (JWT, Helmet, rate limiting), robust validation, and scalable pagination. Clients should implement token refresh, handle role-based access, and leverage analytics endpoints for insights.

## Appendices

### Authentication and Authorization
- Authentication: Bearer token in Authorization header; refresh token for session renewal.
- Authorization: Roles admin, manager, employee; Admin-only endpoints prefixed with authorize('admin'); Manager-only endpoints prefixed with authorize('admin', 'manager').
- Middleware: protect and authorize enforce access control.

**Section sources**
- [middleware/auth.js](file://backend/middleware/auth.js)
- [routes/auth.js:4](file://backend/routes/auth.js#L4)
- [routes/expenses.js:18](file://backend/routes/expenses.js#L18)
- [routes/approvals.js:21-34](file://backend/routes/approvals.js#L21-L34)
- [routes/analytics.js:7-9](file://backend/routes/analytics.js#L7-L9)
- [routes/companies.js:7-8](file://backend/routes/companies.js#L7-L8)
- [routes/users.js:28-30](file://backend/routes/users.js#L28-L30)

### Error Handling
- Centralized error handling: notFound and errorHandler middleware.
- Standard response shape: success boolean, message, optional data.
- Validation errors: express-validator messages returned in response.

**Section sources**
- [server.js:62-63](file://backend/server.js#L62-L63)
- [middleware/errorHandler.js](file://backend/middleware/errorHandler.js)

### Versioning
- No explicit API versioning is implemented in the routes; base path is /api. Consider adding version segments (e.g., /api/v1) for future-proofing.

**Section sources**
- [routes/index.js:12-17](file://backend/routes/index.js#L12-L17)

### Security Considerations
- Helmet: Standard security headers.
- Rate Limiting: Per-IP request throttling on /api.
- Data Sanitization: Mongo sanitize middleware.
- CORS: Origin configurable via FRONTEND_URL with credentials support.
- Passwords: Bcrypt hashing used in authentication flow.
- Tokens: JWT access and refresh tokens; store refresh tokens securely.

**Section sources**
- [server.js:28-53](file://backend/server.js#L28-L53)
- [controllers/authController.js:56-57](file://backend/controllers/authController.js#L56-L57)

### Client Implementation Guidelines
- Store access token in secure HTTP-only cookies or secure storage; use Authorization: Bearer <token> for API calls.
- Implement token refresh on 401 responses.
- Paginate list endpoints; apply filters to reduce payload size.
- For receipts, send multipart/form-data with key receipt and supported image/PDF formats.
- Respect rate limits; implement exponential backoff on 429.

### Data Models Overview
```mermaid
erDiagram
USER {
ObjectId id PK
string email UK
string password
string firstName
string lastName
string role
ObjectId companyId FK
ObjectId managerId FK
number approvalLimit
boolean isActive
date createdAt
date updatedAt
}
COMPANY {
ObjectId id PK
string name
string currency
string country
jsonb settings
date createdAt
date updatedAt
}
ROLE {
ObjectId id PK
ObjectId companyId FK
string name
string description
array permissions
number approvalLevel
string color
date createdAt
date updatedAt
}
EXPENSE {
ObjectId id PK
ObjectId userId FK
ObjectId companyId FK
number amount
string currency
string category
string description
date date
string status
array receipts
jsonb metadata
date createdAt
date updatedAt
}
APPROVAL_FLOW {
ObjectId id PK
ObjectId companyId FK
string name
string type
array levels
string description
array triggers
boolean isDefault
date createdAt
date updatedAt
}
USER ||--|| COMPANY : "belongs_to"
USER ||--o{ EXPENSE : "creates"
EXPENSE ||--o{ APPROVAL_FLOW : "follows"
ROLE ||--o{ USER : "defines_permissions"
```

**Diagram sources**
- [models/User.js](file://backend/models/User.js)
- [models/Company.js](file://backend/models/Company.js)
- [models/Role.js](file://backend/models/Role.js)
- [models/Expense.js](file://backend/models/Expense.js)
- [models/ApprovalFlow.js](file://backend/models/ApprovalFlow.js)