# Authentication & Authorization

<cite>
**Referenced Files in This Document**
- [server.js](file://backend/server.js)
- [auth.js](file://backend/middleware/auth.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [authController.js](file://backend/controllers/authController.js)
- [authService.js](file://backend/services/authService.js)
- [auth.js](file://backend/routes/auth.js)
- [constants.js](file://backend/config/constants.js)
- [User.js](file://backend/models/User.js)
- [Role.js](file://backend/models/Role.js)
- [api.js](file://frontend/src/services/api.js)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
- [Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [Signup.jsx](file://frontend/src/pages/Auth/Signup.jsx)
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
This document explains the authentication and authorization system built on JWT-based security. It covers user registration and login, token generation and refresh flows, role-based access control (RBAC) with Admin, Manager, and Employee roles, password hashing with bcryptjs, input validation and sanitization, and security middleware. Practical examples illustrate authentication flows, token management, and permission checks. Security considerations include rate limiting, CORS protection, and Helmet headers. Troubleshooting guidance and best practices are included for robust deployment.

## Project Structure
The authentication system spans backend controllers, services, middleware, models, and routes, plus frontend authentication stores and API interceptors.

```mermaid
graph TB
subgraph "Backend"
S["server.js"]
RAuth["routes/auth.js"]
CAuth["controllers/authController.js"]
MAuth["middleware/auth.js"]
EAuth["middleware/errorHandler.js"]
SAuth["services/authService.js"]
UModel["models/User.js"]
RModel["models/Role.js"]
CConst["config/constants.js"]
end
subgraph "Frontend"
FApi["services/api.js"]
FStore["store/useAuthStore.js"]
FHook["hooks/useAuth.js"]
FLogin["pages/Auth/Login.jsx"]
FSignup["pages/Auth/Signup.jsx"]
end
S --> RAuth
RAuth --> CAuth
CAuth --> SAuth
CAuth --> UModel
CAuth --> RModel
MAuth --> UModel
S --> EAuth
S --> FApi
FStore --> FApi
FHook --> FStore
FLogin --> FStore
FSignup --> FStore
SAuth --> CConst
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)

**Section sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)

## Core Components
- JWT token generation and verification with secret and expiry configured via environment variables.
- Password hashing using bcryptjs with pre-save hooks.
- Input validation using express-validator on the backend and Zod on the frontend.
- Security middleware: Helmet, rate limiting, CORS, data sanitization, compression.
- RBAC with roles Admin, Manager, Employee and permission matrices.
- Frontend token storage and request interception for Authorization headers.

Key implementation references:
- Token generation and verification: [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- Password hashing and comparison: [User.js:76-90](file://backend/models/User.js#L76-L90)
- Validation rules and routes: [auth.js:8-31](file://backend/routes/auth.js#L8-L31)
- Security middleware: [server.js:28-53](file://backend/server.js#L28-L53)
- RBAC constants and permissions: [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- Frontend auth store and interceptors: [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96), [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

**Section sources**
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [auth.js:8-31](file://backend/routes/auth.js#L8-L31)
- [server.js:28-53](file://backend/server.js#L28-L53)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

## Architecture Overview
The system enforces JWT-based authentication across the backend and integrates with the frontend for seamless token management and protected routing.

```mermaid
sequenceDiagram
participant FE as "Frontend App"
participant API as "Express Server"
participant AuthRoute as "Routes /auth"
participant AuthCtrl as "Auth Controller"
participant AuthService as "AuthService"
participant UserModel as "User Model"
participant RoleModel as "Role Model"
FE->>API : "POST /api/auth/signup"
API->>AuthRoute : "Apply validation"
AuthRoute->>AuthCtrl : "Call signup()"
AuthCtrl->>RoleModel : "Create default roles"
AuthCtrl->>UserModel : "Create admin user"
AuthCtrl->>AuthService : "Generate token + refresh token"
AuthService-->>AuthCtrl : "Tokens"
AuthCtrl-->>FE : "201 Created with tokens"
FE->>API : "POST /api/auth/login"
API->>AuthRoute : "Apply validation"
AuthRoute->>AuthCtrl : "Call login()"
AuthCtrl->>UserModel : "Find user + compare password"
AuthCtrl->>AuthService : "Generate token + refresh token"
AuthService-->>AuthCtrl : "Tokens"
AuthCtrl-->>FE : "200 OK with tokens"
FE->>API : "GET /api/auth/me (Authorization : Bearer)"
API->>AuthRoute : "Protected route"
AuthRoute->>AuthCtrl : "Call getMe()"
AuthCtrl->>UserModel : "Populate company"
AuthCtrl-->>FE : "200 OK with user/company"
```

**Diagram sources**
- [authController.js:11-174](file://backend/controllers/authController.js#L11-L174)
- [authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [User.js:98-100](file://backend/models/User.js#L98-L100)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)

## Detailed Component Analysis

### JWT Token Generation and Refresh
- Access tokens and refresh tokens are generated using a shared secret and configurable expiry windows.
- Refresh endpoint currently generates a temporary token; production-grade systems should validate stored refresh tokens and rotate them securely.

```mermaid
flowchart TD
Start(["Token Request"]) --> GenAccess["Generate Access Token"]
GenAccess --> GenRefresh["Generate Refresh Token"]
GenRefresh --> ReturnTokens["Return Tokens to Client"]
ReturnTokens --> UseAccess["Use Access Token for Protected Requests"]
UseAccess --> Expired{"Access Token Expired?"}
Expired --> |Yes| Refresh["POST /api/auth/refresh"]
Refresh --> NewAccess["Issue New Access Token"]
Expired --> |No| Continue["Proceed with Request"]
NewAccess --> Continue
```

**Diagram sources**
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

**Section sources**
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

### Password Hashing with bcryptjs
- Pre-save hook hashes passwords before saving to the database.
- Password comparison uses bcrypt during login and password change.

```mermaid
flowchart TD
SaveUser["User.save() called"] --> CheckPwd{"Is password modified?"}
CheckPwd --> |No| Next["Skip hashing"]
CheckPwd --> |Yes| Salt["Generate salt"]
Salt --> Hash["Hash password with salt"]
Hash --> Save["Save user record"]
```

**Diagram sources**
- [User.js:76-85](file://backend/models/User.js#L76-L85)

**Section sources**
- [User.js:76-90](file://backend/models/User.js#L76-L90)

### Input Validation and Sanitization
- Backend validation uses express-validator with explicit rules for signup and login.
- Frontend validation uses Zod for user-facing forms.
- Data sanitization and protection middleware include mongo sanitize, Helmet, CORS, compression, and rate limiting.

```mermaid
flowchart TD
Req["Incoming Request"] --> ValidateBE["express-validator rules"]
ValidateBE --> Sanitize["express-mongo-sanitize"]
Sanitize --> RateLimit["Rate Limit Middleware"]
RateLimit --> Route["Route Handler"]
Req --> ValidateFE["Zod schema (Frontend)"]
ValidateFE --> Interceptor["Axios Interceptor (Frontend)"]
Interceptor --> Route
```

**Diagram sources**
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [server.js:32-47](file://backend/server.js#L32-L47)
- [Login.jsx:9-12](file://frontend/src/pages/Auth/Login.jsx#L9-L12)
- [Signup.jsx:48-75](file://frontend/src/pages/Auth/Signup.jsx#L48-L75)

**Section sources**
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [server.js:32-47](file://backend/server.js#L32-L47)
- [Login.jsx:9-12](file://frontend/src/pages/Auth/Login.jsx#L9-L12)
- [Signup.jsx:48-75](file://frontend/src/pages/Auth/Signup.jsx#L48-L75)

### Role-Based Access Control (RBAC)
- Roles: Admin, Manager, Employee.
- Permission matrix defines allowed actions per role.
- Authorization helpers enforce role and permission checks.

```mermaid
classDiagram
class RoleConstants {
+ADMIN
+MANAGER
+EMPLOYEE
}
class PermissionConstants {
+MANAGE_COMPANY
+MANAGE_USERS
+APPROVE_EXPENSES
+SUBMIT_EXPENSES
+VIEW_OWN_EXPENSES
}
class AuthService {
+getUserRoleHierarchy(role)
+hasPermission(userRole, requiredPermission)
}
RoleConstants --> AuthService : "used by"
PermissionConstants --> AuthService : "used by"
```

**Diagram sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [authService.js:36-56](file://backend/services/authService.js#L36-L56)

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [authService.js:36-56](file://backend/services/authService.js#L36-L56)

### Security Middleware Implementation
- Helmet sets strict security headers.
- Rate limiting restricts API requests per IP.
- CORS allows controlled cross-origin requests with credentials.
- Data sanitization prevents NoSQL injection.
- Compression reduces payload sizes.

```mermaid
flowchart TD
Incoming["HTTP Request"] --> Helmet["Helmet headers"]
Helmet --> RateLimit["Rate limit /api"]
RateLimit --> MongoSanitize["Mongo sanitize"]
MongoSanitize --> Compression["Compression"]
Compression --> CORS["CORS policy"]
CORS --> Next["Pass to route handlers"]
```

**Diagram sources**
- [server.js:28-53](file://backend/server.js#L28-L53)

**Section sources**
- [server.js:28-53](file://backend/server.js#L28-L53)

### Authentication Flows

#### User Registration Flow
- Validates input, creates company with auto-detected currency, creates admin user, seeds default roles, and issues tokens.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express"
participant Ctrl as "AuthController"
participant Role as "Role model"
participant User as "User model"
participant JWT as "AuthService"
FE->>API : "POST /api/auth/signup"
API->>Ctrl : "signup()"
Ctrl->>Role : "createDefaultRoles(companyId)"
Ctrl->>User : "create admin user"
Ctrl->>JWT : "generateToken(), generateRefreshToken()"
Ctrl-->>FE : "201 Created with tokens"
```

**Diagram sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)

**Section sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)

#### User Login Flow
- Validates credentials, checks account status, compares password, and issues tokens.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express"
participant Ctrl as "AuthController"
participant User as "User model"
participant JWT as "AuthService"
FE->>API : "POST /api/auth/login"
API->>Ctrl : "login()"
Ctrl->>User : "findOne + comparePassword"
Ctrl->>JWT : "generateToken(), generateRefreshToken()"
Ctrl-->>FE : "200 OK with tokens"
```

**Diagram sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [User.js:88-90](file://backend/models/User.js#L88-L90)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)

**Section sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [User.js:88-90](file://backend/models/User.js#L88-L90)
- [authService.js:6-15](file://backend/services/authService.js#L6-L15)

#### Protected Route Access Flow
- Middleware extracts Bearer token, verifies it, loads user, and attaches to request.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express"
participant MW as "auth.js protect"
participant JWT as "verifyToken"
participant User as "User model"
FE->>API : "GET /api/auth/me (Authorization : Bearer)"
API->>MW : "protect()"
MW->>JWT : "verifyToken()"
JWT-->>MW : "decoded user id"
MW->>User : "findById(-password)"
User-->>MW : "user"
MW-->>FE : "200 OK with user"
```

**Diagram sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [authService.js:18-24](file://backend/services/authService.js#L18-L24)
- [User.js:104](file://backend/models/User.js#L104)

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [authService.js:18-24](file://backend/services/authService.js#L18-L24)
- [User.js:104](file://backend/models/User.js#L104)

### Token Management and Frontend Integration
- Frontend stores tokens in localStorage and attaches Authorization header automatically.
- Interceptors handle 401 responses by clearing tokens and redirecting to login.

```mermaid
sequenceDiagram
participant Store as "useAuthStore"
participant API as "axios api"
participant Server as "Backend"
Store->>API : "login() -> POST /api/auth/login"
API->>Server : "Request with Authorization header"
Server-->>API : "200 OK with tokens"
API-->>Store : "Response"
Store->>API : "Subsequent requests"
API->>Server : "Attach Bearer token"
Server-->>API : "Responses"
API-->>Store : "Handle 401 -> clear tokens"
```

**Diagram sources**
- [useAuthStore.js:13-31](file://frontend/src/store/useAuthStore.js#L13-L31)
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

**Section sources**
- [useAuthStore.js:13-31](file://frontend/src/store/useAuthStore.js#L13-L31)
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

## Dependency Analysis
The authentication system exhibits clear separation of concerns:
- Controllers depend on services for token operations and models for persistence.
- Middleware depends on services for token verification and models for user lookup.
- Frontend depends on the backend API and manages tokens locally.

```mermaid
graph LR
FE["Frontend"] --> API["Express API"]
API --> Routes["Routes"]
Routes --> Controller["Auth Controller"]
Controller --> Service["AuthService"]
Controller --> Models["User/Role Models"]
API --> MW["Auth Middleware"]
MW --> Service
MW --> Models
API --> Sec["Security Middleware"]
```

**Diagram sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [server.js:28-53](file://backend/server.js#L28-L53)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

**Section sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [server.js:28-53](file://backend/server.js#L28-L53)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Performance Considerations
- Use refresh tokens responsibly: store hashed refresh tokens server-side and invalidate on logout or suspicious activity.
- Optimize bcrypt cost appropriately for your environment to balance security and latency.
- Apply rate limits per endpoint where appropriate to reduce brute-force risks.
- Keep token lifetimes minimal; rely on refresh tokens for session continuity.
- Monitor slow routes and consider caching non-sensitive user metadata.

## Troubleshooting Guide
Common issues and resolutions:
- Invalid or expired token: Ensure clients re-authenticate or refresh tokens. The backend middleware returns 401 for invalid/expired tokens.
  - Reference: [auth.js:18-44](file://backend/middleware/auth.js#L18-L44), [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)
- Duplicate email on signup: The backend validates uniqueness and returns a 400 error.
  - Reference: [authController.js:27-32](file://backend/controllers/authController.js#L27-L32)
- Missing required fields: Validation returns structured errors with field names.
  - Reference: [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- Too many requests: Rate limiting blocks repeated requests; adjust window and max values.
  - Reference: [server.js:32-37](file://backend/server.js#L32-L37)
- CORS errors: Confirm frontend origin matches backend CORS configuration and credentials are enabled.
  - Reference: [server.js:50-53](file://backend/server.js#L50-L53)
- Frontend 401 handling: Axios interceptor clears tokens and redirects to login.
  - Reference: [api.js:65-71](file://frontend/src/services/api.js#L65-L71)
- Token not attached: Verify localStorage token presence and Authorization interceptor logic.
  - Reference: [api.js:14-38](file://frontend/src/services/api.js#L14-L38), [useAuthStore.js:13-31](file://frontend/src/store/useAuthStore.js#L13-L31)

Best practices:
- Always require HTTPS in production.
- Rotate secrets regularly and store them securely.
- Log and monitor authentication failures without exposing sensitive details.
- Enforce strong password policies and consider multi-factor authentication.

**Section sources**
- [auth.js:18-44](file://backend/middleware/auth.js#L18-L44)
- [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)
- [authController.js:27-32](file://backend/controllers/authController.js#L27-L32)
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [server.js:32-37](file://backend/server.js#L32-L37)
- [server.js:50-53](file://backend/server.js#L50-L53)
- [api.js:65-71](file://frontend/src/services/api.js#L65-L71)
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)
- [useAuthStore.js:13-31](file://frontend/src/store/useAuthStore.js#L13-L31)

## Conclusion
The system implements a robust JWT-based authentication and authorization framework with bcrypt-powered password hashing, comprehensive input validation, and layered security middleware. RBAC is defined via constants and enforced by middleware and services. The frontend integrates seamlessly with token storage and request interception. To harden the system further, implement secure refresh token handling, stricter rate limiting, and enhanced audit logging.