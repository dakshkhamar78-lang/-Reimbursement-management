# JWT Token Management

<cite>
**Referenced Files in This Document**
- [authController.js](file://backend/controllers/authController.js)
- [authService.js](file://backend/services/authService.js)
- [auth.js](file://backend/middleware/auth.js)
- [constants.js](file://backend/config/constants.js)
- [User.js](file://backend/models/User.js)
- [auth.js](file://backend/routes/auth.js)
- [api.js](file://frontend/src/services/api.js)
- [index.js](file://frontend/src/services/index.js)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [server.js](file://backend/server.js)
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
This document explains the JWT token management implementation in the Reimbursement Management application. It covers token generation via generateToken(), refresh token creation via generateRefreshToken(), token validation middleware, and the end-to-end authentication flow. It also documents token structure, payload contents, security considerations for token storage, refresh token mechanisms, and integration patterns with the frontend application.

## Project Structure
The JWT implementation spans backend services and controllers, middleware for protection and authorization, and frontend services for token persistence and request interception.

```mermaid
graph TB
subgraph "Backend"
A["authController.js"]
B["authService.js"]
C["auth.js (middleware)"]
D["routes/auth.js"]
E["User.js (model)"]
F["server.js"]
end
subgraph "Frontend"
G["api.js (Axios)"]
H["index.js (authService)"]
I["useAuthStore.js"]
J["Login.jsx"]
end
A --> B
A --> C
D --> A
C --> E
F --> D
H --> G
I --> H
J --> I
```

**Diagram sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [server.js:1-80](file://backend/server.js#L1-L80)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

**Section sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [server.js:1-80](file://backend/server.js#L1-L80)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

## Core Components
- Token generation service:
  - generateToken(userId, expiresIn): Creates an access token signed with a secret and configured expiration.
  - generateRefreshToken(userId): Creates a refresh token with a separate expiration.
  - verifyToken(token): Verifies and decodes tokens using the shared secret.
- Authentication controller:
  - Handles login and signup, generating both access and refresh tokens and returning them to clients.
  - Implements a refresh endpoint to issue new access tokens.
- Authorization middleware:
  - protect(): Extracts Bearer token from Authorization header, verifies it, loads user, and attaches to request.
  - authorize(...roles): Role-based authorization.
  - hasPermission(permission): Permission-based authorization.
- Frontend token management:
  - Axios interceptors automatically attach Authorization headers for protected routes.
  - Local storage persists tokens and clears them on 401 responses.
  - Zustand store coordinates login, signup, and logout actions.

**Section sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [authController.js:55-79](file://backend/controllers/authController.js#L55-L79)
- [authController.js:117-136](file://backend/controllers/authController.js#L117-L136)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [index.js:3-37](file://frontend/src/services/index.js#L3-L37)
- [useAuthStore.js:12-65](file://frontend/src/store/useAuthStore.js#L12-L65)

## Architecture Overview
The system uses bearer tokens for stateless authentication. On successful login/signup, the backend returns both access and refresh tokens. The frontend stores tokens and sends the access token in Authorization headers for protected routes. On 401 responses, the frontend clears stored tokens and redirects to login.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Backend API"
participant AuthCtrl as "authController.js"
participant AuthSvc as "authService.js"
participant MW as "auth.js (protect)"
participant UserMD as "User.js"
FE->>API : POST /auth/login (credentials)
API->>AuthCtrl : login()
AuthCtrl->>AuthSvc : generateToken(userId)
AuthCtrl->>AuthSvc : generateRefreshToken(userId)
AuthCtrl-->>FE : { token, refreshToken }
FE->>API : GET /auth/me (Authorization : Bearer token)
API->>MW : protect()
MW->>AuthSvc : verifyToken(token)
MW->>UserMD : findById(decoded.id)
UserMD-->>MW : user (no password)
MW-->>API : attach user to req
API-->>FE : { user }
FE->>API : POST /auth/refresh (refreshToken)
API->>AuthCtrl : refreshToken()
AuthCtrl->>AuthSvc : generateToken(userId)
AuthCtrl-->>FE : { token }
```

**Diagram sources**
- [authController.js:91-139](file://backend/controllers/authController.js#L91-L139)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)

## Detailed Component Analysis

### Token Generation and Verification
- Access token payload:
  - Contains a user identifier used to load the user during validation.
  - Expiration controlled by environment configuration.
- Refresh token payload:
  - Also contains the user identifier.
  - Separate, longer-lived expiration for issuing new access tokens.
- Verification:
  - Uses a shared secret to verify signatures.
  - Throws on invalid or expired tokens.

```mermaid
flowchart TD
Start(["generateToken(userId)"]) --> Build["Build payload { id: userId }"]
Build --> Sign["jwt.sign(payload, JWT_SECRET, { expiresIn })"]
Sign --> ReturnAT["Return access token"]
RTStart(["generateRefreshToken(userId)"]) --> BuildRT["Build payload { id: userId }"]
BuildRT --> SignRT["jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRE })"]
SignRT --> ReturnRT["Return refresh token"]
VStart(["verifyToken(token)"]) --> TryVerify["jwt.verify(token, JWT_SECRET)"]
TryVerify --> |Success| Decoded["Return decoded payload"]
TryVerify --> |Error| ThrowErr["Throw 'Invalid or expired token'"]
```

**Diagram sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)

**Section sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)

### Authentication Controller: Login and Signup
- On successful authentication:
  - Generates both access and refresh tokens.
  - Returns tokens alongside user and company data.
- On refresh:
  - Validates refresh token presence.
  - Issues a new access token (placeholder logic currently uses a temporary user ID).

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant AC as "authController.js"
participant AS as "authService.js"
FE->>AC : POST /auth/login
AC->>AS : generateToken(userId)
AC->>AS : generateRefreshToken(userId)
AC-->>FE : { token, refreshToken }
FE->>AC : POST /auth/refresh
AC->>AS : generateToken(userId)
AC-->>FE : { token }
```

**Diagram sources**
- [authController.js:91-139](file://backend/controllers/authController.js#L91-L139)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)

**Section sources**
- [authController.js:55-79](file://backend/controllers/authController.js#L55-L79)
- [authController.js:117-136](file://backend/controllers/authController.js#L117-L136)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

### Authorization Middleware
- protect():
  - Extracts Bearer token from Authorization header.
  - Verifies token and loads user without password.
  - Attaches user to request for downstream handlers.
- authorize(...roles):
  - Ensures the user’s role is among allowed roles.
- hasPermission(permission):
  - Ensures the user has the required permission.

```mermaid
flowchart TD
MStart(["protect(req,res,next)"]) --> ReadHeader["Read Authorization header"]
ReadHeader --> HasToken{"Has Bearer token?"}
HasToken --> |No| Unauthorized["401 Not authorized"]
HasToken --> |Yes| Verify["verifyToken(token)"]
Verify --> Decode["Load user by decoded.id"]
Decode --> Found{"User exists?"}
Found --> |No| Invalid["401 Invalid or expired token"]
Found --> |Yes| Attach["Attach user to req"]
Attach --> Next["next()"]
```

**Diagram sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [User.js:1-105](file://backend/models/User.js#L1-L105)

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [User.js:1-105](file://backend/models/User.js#L1-L105)

### Frontend Token Management and Interceptors
- Axios request interceptor:
  - Reads token from localStorage and adds Authorization header for protected routes.
- Axios response interceptor:
  - On 401, clears tokens and navigates to login.
  - Handles other common errors gracefully.
- Auth service:
  - Persists tokens on successful login/signup.
  - Clears tokens on logout.
- Store:
  - Holds user, company, token, and authentication state.
  - Triggers current user fetch on mount when token is present.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant Store as "useAuthStore.js"
participant API as "api.js (Axios)"
participant BE as "Backend"
FE->>Store : login(credentials)
Store->>API : POST /auth/login
API->>BE : Send credentials
BE-->>API : { token, refreshToken }
API-->>Store : Persist tokens in localStorage
Store-->>FE : Update state
FE->>API : GET /auth/me
API->>API : Add Authorization header
API->>BE : Forward request
BE-->>API : { user }
API-->>FE : { user }
API-->>FE : 401 Unauthorized
API->>API : Remove tokens from localStorage
API-->>FE : Redirect to /login
```

**Diagram sources**
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [index.js:3-37](file://frontend/src/services/index.js#L3-L37)
- [useAuthStore.js:12-65](file://frontend/src/store/useAuthStore.js#L12-L65)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

**Section sources**
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [index.js:3-37](file://frontend/src/services/index.js#L3-L37)
- [useAuthStore.js:12-65](file://frontend/src/store/useAuthStore.js#L12-L65)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

### Token Payload and Security Considerations
- Token payload:
  - Access token: user identifier for subsequent user lookup.
  - Refresh token: user identifier for issuing new access tokens.
- Security considerations:
  - Tokens are signed with a secret; keep the secret secure and rotate it periodically.
  - Use HTTPS to prevent token interception.
  - Store tokens in secure, httpOnly cookies if possible; otherwise, localStorage is used in this project.
  - Enforce short access token lifetimes and longer refresh token lifetimes.
  - Implement refresh token rotation and revocation on suspicious activity.
  - Avoid storing sensitive data in JWT payloads.

**Section sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)

### Practical Examples and Integration Patterns
- Authentication flow:
  - Login/signup returns tokens; frontend stores them and sends Authorization headers.
- Protected routes:
  - Apply the protect middleware to routes requiring authentication.
  - Use authorize and hasPermission for role and permission checks.
- Refresh token mechanism:
  - Call the refresh endpoint to obtain a new access token when needed.

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)
- [api.js:14-38](file://frontend/src/services/api.js#L14-L38)

## Dependency Analysis
- Backend dependencies:
  - jsonwebtoken for signing and verifying tokens.
  - express-validator for input validation.
  - bcryptjs for password hashing.
- Frontend dependencies:
  - axios for HTTP requests.
  - zustand for state management.

```mermaid
graph LR
BE["Backend"] -- "jsonwebtoken" --> JWT["JWT Operations"]
BE -- "express-validator" --> VAL["Validation"]
BE -- "bcryptjs" --> HASH["Password Hashing"]
FE["Frontend"] -- "axios" --> HTTP["HTTP Requests"]
FE -- "zustand" --> STATE["State Management"]
```

**Diagram sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

**Section sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

## Performance Considerations
- Keep access token lifetime minimal to reduce exposure windows.
- Use refresh tokens for prolonged sessions with periodic re-authentication.
- Avoid heavy data in JWT payloads; fetch additional data on demand.
- Ensure efficient user lookup by indexed fields in the user model.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- 401 Unauthorized:
  - Indicates invalid or expired token. The frontend clears tokens and navigates to login.
- 403 Forbidden:
  - Insufficient permissions or role mismatch. Verify user role and permissions.
- Network errors:
  - Confirm backend is running and reachable. Check CORS configuration and environment variables.
- Token not attached:
  - Ensure Authorization header is set by the interceptor and localStorage contains the token.

**Section sources**
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)

## Conclusion
The JWT implementation provides a clear separation of concerns: token generation and verification in the backend service, robust middleware protection, and client-side token persistence and request interception. By following the outlined security practices and refresh token strategies, the system maintains strong authentication and a good user experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables and Configuration
- Backend:
  - JWT_SECRET: Secret key for signing tokens.
  - JWT_EXPIRE: Access token expiration.
  - JWT_REFRESH_EXPIRE: Refresh token expiration.
  - RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS: Rate limiting configuration.
  - FRONTEND_URL: CORS origin for frontend.
- Frontend:
  - VITE_API_URL: Base URL for API requests.

**Section sources**
- [server.js:15-53](file://backend/server.js#L15-L53)
- [api.js:3-4](file://frontend/src/services/api.js#L3-L4)