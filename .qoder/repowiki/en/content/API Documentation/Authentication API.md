# Authentication API

<cite>
**Referenced Files in This Document**
- [authController.js](file://backend/controllers/authController.js)
- [auth.js](file://backend/routes/auth.js)
- [authService.js](file://backend/services/authService.js)
- [auth.js](file://backend/middleware/auth.js)
- [User.js](file://backend/models/User.js)
- [constants.js](file://backend/config/constants.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [server.js](file://backend/server.js)
- [Role.js](file://backend/models/Role.js)
- [Signup.jsx](file://frontend/src/pages/Auth/Signup.jsx)
- [Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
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
This document provides comprehensive API documentation for the Authentication RESTful endpoints. It covers HTTP methods, URL patterns, request/response schemas, JWT token implementation, authentication middleware usage, password hashing with bcrypt, role-based access control, and security considerations such as token expiration and refresh mechanisms. It also includes common use cases like user onboarding, login workflows, and profile updates.

## Project Structure
The authentication module spans backend controllers, routes, middleware, services, models, and frontend components. The backend exposes REST endpoints under /api/auth, while the frontend handles user onboarding and login flows.

```mermaid
graph TB
subgraph "Backend"
R["Routes: /api/auth/*"]
C["Controllers: authController.js"]
MW["Middleware: auth.js"]
S["Services: authService.js"]
M["Models: User.js, Role.js"]
CFG["Config: constants.js"]
EH["Error Handler: errorHandler.js"]
end
subgraph "Frontend"
FE_Signup["Signup.jsx"]
FE_Login["Login.jsx"]
FE_Store["useAuthStore.js"]
end
FE_Signup --> R
FE_Login --> R
FE_Store --> FE_Signup
FE_Store --> FE_Login
R --> C
C --> MW
C --> S
C --> M
S --> CFG
MW --> M
M --> CFG
R --> EH
```

**Diagram sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

**Section sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [server.js:1-80](file://backend/server.js#L1-L80)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

## Core Components
- Authentication endpoints: POST /api/auth/signup, POST /api/auth/login, GET/PUT /api/auth/me, PUT /api/auth/change-password, POST /api/auth/refresh.
- JWT-based authentication with access and refresh tokens.
- Password hashing using bcrypt.
- Role-based access control (RBAC) and permission matrix.
- Express middleware for protecting routes and validating requests.
- Frontend onboarding and login flows with token storage and retrieval.

**Section sources**
- [auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [User.js:77-90](file://backend/models/User.js#L77-L90)
- [auth.js:6-74](file://backend/middleware/auth.js#L6-L74)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Signup.jsx:89-104](file://frontend/src/pages/Auth/Signup.jsx#L89-L104)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

## Architecture Overview
The authentication flow integrates frontend forms, backend routes, controllers, middleware, services, and models. Controllers handle business logic, middleware enforces authentication and authorization, services manage JWT operations, and models persist user and role data.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Route as "Route : /api/auth"
participant Ctrl as "Controller : authController.js"
participant MW as "Middleware : auth.js"
participant Svc as "Service : authService.js"
participant Model as "Model : User.js"
FE->>Route : POST /api/auth/signup
Route->>Ctrl : signup()
Ctrl->>Svc : generateToken(), generateRefreshToken()
Ctrl->>Model : create company and admin user
Ctrl-->>FE : 201 JSON {user, company, token, refreshToken}
FE->>Route : POST /api/auth/login
Route->>Ctrl : login()
Ctrl->>Model : find user by email
Ctrl->>Model : comparePassword()
Ctrl->>Svc : generateToken(), generateRefreshToken()
Ctrl-->>FE : 200 JSON {user, token, refreshToken}
```

**Diagram sources**
- [auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [authController.js:11-140](file://backend/controllers/authController.js#L11-L140)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)
- [User.js:88-90](file://backend/models/User.js#L88-L90)

## Detailed Component Analysis

### Authentication Endpoints

#### POST /api/auth/signup
- Purpose: Onboard new users and create a company with an admin user.
- Access: Public.
- Request body:
  - email: string, required, validated as email.
  - password: string, required, minimum 8 characters.
  - firstName: string, required.
  - lastName: string, required.
  - companyName: string, required.
  - country: string, required, 2-letter country code.
- Response (201):
  - success: boolean.
  - data.user: { id, email, firstName, lastName, role, companyId }.
  - data.company: { id, name, currency, country }.
  - data.token: string (JWT access token).
  - data.refreshToken: string (JWT refresh token).
- Response (400):
  - success: false, message: "Missing required fields" or similar validation message.
- Response (400):
  - success: false, message: "User already exists".
- Notes:
  - Creates company with auto-detected currency.
  - Creates default roles for the company.
  - Generates both access and refresh tokens.

**Section sources**
- [auth.js:9-16](file://backend/routes/auth.js#L9-L16)
- [auth.js:24-24](file://backend/routes/auth.js#L24-L24)
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)
- [Role.js:43-98](file://backend/models/Role.js#L43-L98)

#### POST /api/auth/login
- Purpose: Authenticate existing users.
- Access: Public.
- Request body:
  - email: string, required.
  - password: string, required.
- Response (200):
  - success: boolean.
  - data.user: { id, email, firstName, lastName, role, companyId, avatar }.
  - data.token: string (JWT access token).
  - data.refreshToken: string (JWT refresh token).
- Response (400):
  - success: false, message: "Please provide email and password".
- Response (401):
  - success: false, message: "Invalid credentials".
- Response (403):
  - success: false, message: "Account is deactivated".
- Notes:
  - Requires active user.
  - Uses bcrypt-comparison for passwords.

**Section sources**
- [auth.js:18-21](file://backend/routes/auth.js#L18-L21)
- [auth.js:25-25](file://backend/routes/auth.js#L25-L25)
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [User.js:88-90](file://backend/models/User.js#L88-L90)

#### GET /api/auth/me
- Purpose: Retrieve current user profile.
- Access: Private (requires Bearer token).
- Headers:
  - Authorization: Bearer <token>.
- Response (200):
  - success: boolean.
  - data.user: { id, email, firstName, lastName, role, companyId, avatar, permissions }.
  - data.company: populated company object.
- Response (404):
  - success: false, message: "User not found".

**Section sources**
- [auth.js:26-26](file://backend/routes/auth.js#L26-L26)
- [authController.js:145-174](file://backend/controllers/authController.js#L145-L174)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)

#### PUT /api/auth/me
- Purpose: Update profile (firstName, lastName, avatar).
- Access: Private (requires Bearer token).
- Headers:
  - Authorization: Bearer <token>.
- Request body:
  - firstName: string.
  - lastName: string.
  - avatar: string.
- Response (200):
  - success: boolean.
  - data: { id, email, firstName, lastName, avatar }.

**Section sources**
- [auth.js:27-27](file://backend/routes/auth.js#L27-L27)
- [authController.js:179-202](file://backend/controllers/authController.js#L179-L202)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)

#### PUT /api/auth/change-password
- Purpose: Change user password.
- Access: Private (requires Bearer token).
- Headers:
  - Authorization: Bearer <token>.
- Request body:
  - currentPassword: string, required.
  - newPassword: string, required.
- Response (200):
  - success: boolean.
  - message: "Password changed successfully".
- Response (400):
  - success: false, message: "Please provide current and new password".
- Response (401):
  - success: false, message: "Current password is incorrect".

**Section sources**
- [auth.js:28-28](file://backend/routes/auth.js#L28-L28)
- [authController.js:207-234](file://backend/controllers/authController.js#L207-L234)
- [User.js:88-90](file://backend/models/User.js#L88-L90)

#### POST /api/auth/refresh
- Purpose: Refresh access token using a refresh token.
- Access: Public.
- Request body:
  - refreshToken: string, required.
- Response (200):
  - success: boolean.
  - data.token: string (new access token).
- Response (400):
  - success: false, message: "Refresh token required".
- Notes:
  - Current implementation generates a new access token; production should verify stored refresh tokens.

**Section sources**
- [auth.js:29-29](file://backend/routes/auth.js#L29-L29)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [authService.js:11-15](file://backend/services/authService.js#L11-L15)

### JWT Token Implementation Details
- Access token generation:
  - Payload: { id }.
  - Expiration: configured via environment variable.
  - Signing: HS256 with secret from environment.
- Refresh token generation:
  - Payload: { id }.
  - Expiration: configured via environment variable.
  - Signing: HS256 with secret from environment.
- Token verification:
  - Verifies signature and expiration.
  - Throws error for invalid/expired tokens.
- Frontend usage:
  - Stores tokens in localStorage after signup/login.
  - Sends Authorization: Bearer <token> header for protected routes.

**Section sources**
- [authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [Signup.jsx:95-99](file://frontend/src/pages/Auth/Signup.jsx#L95-L99)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

### Authentication Middleware Usage
- protect middleware:
  - Extracts Bearer token from Authorization header.
  - Verifies token and attaches user object to request.
  - Returns 401 for missing/invalid/expired tokens.
- authorize(role...) and hasPermission(permission):
  - Role-based and permission-based authorization helpers.
  - Return 403 for insufficient privileges.

**Section sources**
- [auth.js:6-74](file://backend/middleware/auth.js#L6-L74)

### Password Hashing with Bcrypt
- Pre-save hook hashes password with bcrypt salt rounds 10.
- comparePassword method compares candidate password against stored hash.
- Password fields are excluded from queries by default.

**Section sources**
- [User.js:77-90](file://backend/models/User.js#L77-L90)

### Role-Based Access Control
- Roles:
  - ADMIN, MANAGER, EMPLOYEE.
- Permissions:
  - Matrix defines allowed actions per role.
  - Roles and permissions are enforced via middleware helpers.
- Default roles:
  - Created per company with system-defined permissions and approval levels.

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [authService.js:37-56](file://backend/services/authService.js#L37-L56)
- [Role.js:43-98](file://backend/models/Role.js#L43-L98)

### Request/Response Schemas

#### POST /api/auth/signup
- Request:
  - email: string (required)
  - password: string (required, min 8)
  - firstName: string (required)
  - lastName: string (required)
  - companyName: string (required)
  - country: string (required, 2 chars)
- Response (201):
  - user: { id, email, firstName, lastName, role, companyId }
  - company: { id, name, currency, country }
  - token: string
  - refreshToken: string

#### POST /api/auth/login
- Request:
  - email: string (required)
  - password: string (required)
- Response (200):
  - user: { id, email, firstName, lastName, role, companyId, avatar }
  - token: string
  - refreshToken: string

#### GET /api/auth/me
- Response (200):
  - user: { id, email, firstName, lastName, role, companyId, avatar, permissions }
  - company: populated company object

#### PUT /api/auth/me
- Request:
  - firstName: string
  - lastName: string
  - avatar: string
- Response (200):
  - { id, email, firstName, lastName, avatar }

#### PUT /api/auth/change-password
- Request:
  - currentPassword: string (required)
  - newPassword: string (required)
- Response (200):
  - message: "Password changed successfully"

#### POST /api/auth/refresh
- Request:
  - refreshToken: string (required)
- Response (200):
  - token: string

**Section sources**
- [auth.js:9-21](file://backend/routes/auth.js#L9-L21)
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)

### Authentication Headers
- Authorization: Bearer <access_token>
- Used for GET/PUT /api/auth/me and PUT /api/auth/change-password.

**Section sources**
- [auth.js:11-13](file://backend/middleware/auth.js#L11-L13)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)

### Successful and Error Responses
- Successful responses:
  - 201 on signup with user/company and tokens.
  - 200 on login with user and tokens.
  - 200 on profile update and password change.
- Error responses:
  - 400 for validation failures and missing fields.
  - 401 for invalid/expired tokens and invalid credentials.
  - 403 for insufficient roles/permissions.
  - 404 for resource not found.
  - 5xx for server errors.

**Section sources**
- [authController.js:11-258](file://backend/controllers/authController.js#L11-L258)
- [auth.js:15-48](file://backend/middleware/auth.js#L15-L48)
- [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)

### Common Use Cases
- User onboarding:
  - Client sends POST /api/auth/signup with required fields.
  - Server responds with user, company, and tokens.
  - Client stores tokens and navigates to dashboard.
- Login workflow:
  - Client sends POST /api/auth/login with credentials.
  - Server responds with user and tokens.
  - Client stores tokens and sets Authorization header for subsequent requests.
- Profile updates:
  - Client sends PUT /api/auth/me with profile fields.
  - Server responds with updated profile.

**Section sources**
- [auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [authController.js:11-202](file://backend/controllers/authController.js#L11-L202)
- [Signup.jsx:89-104](file://frontend/src/pages/Auth/Signup.jsx#L89-L104)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

## Dependency Analysis
```mermaid
graph LR
FE_Signup["Signup.jsx"] --> API["/api/auth/signup"]
FE_Login["Login.jsx"] --> API2["/api/auth/login"]
API --> Ctrl["authController.js"]
API2 --> Ctrl
Ctrl --> MW["auth.js (protect)"]
Ctrl --> Svc["authService.js"]
Ctrl --> ModelU["User.js"]
Ctrl --> ModelR["Role.js"]
MW --> ModelU
Svc --> CFG["constants.js"]
ModelU --> CFG
ModelR --> CFG
```

**Diagram sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

**Section sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

## Performance Considerations
- Token generation and verification are lightweight; avoid excessive refresh token usage.
- bcrypt hashing occurs on save; batch operations should minimize password updates.
- Use appropriate JWT expiration values to balance security and UX.
- Apply rate limiting at the gateway or middleware level to prevent abuse.

## Troubleshooting Guide
- Missing Authorization header:
  - Symptom: 401 Not authorized to access this route.
  - Resolution: Include Authorization: Bearer <token> header.
- Invalid or expired token:
  - Symptom: 401 Invalid or expired token.
  - Resolution: Obtain a new access token using refresh endpoint or re-login.
- Insufficient permissions:
  - Symptom: 403 User role 'X' is not authorized to access this route or User does not have permission.
  - Resolution: Ensure user has required role or permission.
- Validation errors:
  - Symptom: 400 with field-specific messages.
  - Resolution: Fix input according to validation rules (email format, password length, required fields).
- Server errors:
  - Symptom: 500 with generic message.
  - Resolution: Check server logs and environment configuration.

**Section sources**
- [auth.js:15-48](file://backend/middleware/auth.js#L15-L48)
- [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)

## Conclusion
The Authentication API provides secure, role-aware endpoints for user onboarding, login, profile management, and token refresh. It leverages JWT for stateless authentication, bcrypt for password hashing, and robust middleware for protection and validation. The frontend integrates seamlessly with these endpoints to deliver a smooth user experience.

## Appendices

### Security Considerations
- Token expiration:
  - Configure JWT_EXPIRE and JWT_REFRESH_EXPIRE appropriately.
- Refresh token mechanism:
  - Current implementation generates new access tokens; production should persist and verify refresh tokens.
- Session management:
  - Tokens are stored in localStorage on the frontend; consider HttpOnly cookies for enhanced security.
- CORS and rate limiting:
  - CORS is enabled with credentials; rate limiting is applied to /api.

**Section sources**
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [server.js:50-53](file://backend/server.js#L50-L53)
- [server.js:32-37](file://backend/server.js#L32-L37)