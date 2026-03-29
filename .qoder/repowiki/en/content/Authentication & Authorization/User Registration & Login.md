# User Registration & Login

<cite>
**Referenced Files in This Document**
- [authController.js](file://backend/controllers/authController.js)
- [auth.js](file://backend/routes/auth.js)
- [authService.js](file://backend/services/authService.js)
- [auth.js](file://backend/middleware/auth.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [constants.js](file://backend/config/constants.js)
- [User.js](file://backend/models/User.js)
- [Company.js](file://backend/models/Company.js)
- [Role.js](file://backend/models/Role.js)
- [currencyService.js](file://backend/services/currencyService.js)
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

## Introduction
This document explains the complete user registration and login processes for the Reimbursement Management application. It covers:
- Registration flow: company creation with auto-currency detection, admin user creation, default role assignment, and token generation
- Login validation: password verification, account activation checks, and error handling
- Practical examples of request payloads and response structures
- Input validation, duplicate user prevention, and company association during registration
- The relationship between User, Company, and Role models
- Troubleshooting guidance and security considerations

## Project Structure
The authentication system spans backend controllers, models, services, middleware, and frontend pages/stores. The backend exposes REST endpoints for signup, login, and profile management, while the frontend provides user interfaces and state management for authentication actions.

```mermaid
graph TB
subgraph "Frontend"
FE_Signup["Signup.jsx"]
FE_Login["Login.jsx"]
FE_Store["useAuthStore.js"]
end
subgraph "Backend"
Route_Auth["routes/auth.js"]
Ctrl_Auth["controllers/authController.js"]
MW_Auth["middleware/auth.js"]
MW_Error["middleware/errorHandler.js"]
Svc_Auth["services/authService.js"]
Svc_Currency["services/currencyService.js"]
Model_User["models/User.js"]
Model_Company["models/Company.js"]
Model_Role["models/Role.js"]
Cst_Consts["config/constants.js"]
end
FE_Signup --> FE_Store
FE_Login --> FE_Store
FE_Store --> Route_Auth
FE_Store --> Ctrl_Auth
Route_Auth --> Ctrl_Auth
Ctrl_Auth --> Model_User
Ctrl_Auth --> Model_Company
Ctrl_Auth --> Model_Role
Ctrl_Auth --> Svc_Auth
Ctrl_Auth --> Svc_Currency
Ctrl_Auth --> MW_Auth
Ctrl_Auth --> MW_Error
MW_Auth --> Model_User
Svc_Auth --> Cst_Consts
```

**Diagram sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

**Section sources**
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

## Core Components
- Authentication controller: Implements signup, login, profile retrieval, and token refresh
- Authentication service: Generates and verifies JWT tokens and manages role hierarchy and permissions
- Middleware: Protects routes, authorizes roles/permissions, and validates requests
- Models: User, Company, Role define data structures and relationships
- Frontend pages and store: Provide forms and manage authentication state

Key responsibilities:
- Registration: Validates inputs, prevents duplicates, creates company with auto-currency, creates admin user, assigns default roles, and issues tokens
- Login: Validates credentials, checks account activation, compares passwords, and issues tokens
- Security: Password hashing, token-based session, protected routes, and input validation

**Section sources**
- [authController.js:8-140](file://backend/controllers/authController.js#L8-L140)
- [authService.js:5-57](file://backend/services/authService.js#L5-L57)
- [auth.js:5-100](file://backend/middleware/auth.js#L5-L100)
- [User.js:5-105](file://backend/models/User.js#L5-L105)
- [Company.js:4-101](file://backend/models/Company.js#L4-L101)
- [Role.js:3-108](file://backend/models/Role.js#L3-L108)
- [Signup.jsx:48-130](file://frontend/src/pages/Auth/Signup.jsx#L48-L130)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

## Architecture Overview
The authentication flow integrates frontend UI, backend routes, controllers, models, services, and middleware. Requests pass through validation and middleware before reaching controllers, which orchestrate model operations and service functions.

```mermaid
sequenceDiagram
participant FE as "Frontend Pages<br/>Signup.jsx / Login.jsx"
participant Store as "Frontend Store<br/>useAuthStore.js"
participant Route as "Routes<br/>routes/auth.js"
participant Ctrl as "Auth Controller<br/>authController.js"
participant UserM as "Model User<br/>User.js"
participant CompM as "Model Company<br/>Company.js"
participant RoleM as "Model Role<br/>Role.js"
participant AuthSvc as "Service Auth<br/>authService.js"
participant Mid as "Middleware Auth<br/>middleware/auth.js"
FE->>Store : "Call login()/signup()"
Store->>Route : "POST /api/auth/*"
Route->>Ctrl : "Invoke controller action"
Ctrl->>Ctrl : "Validate inputs"
Ctrl->>UserM : "Find user by email"
UserM-->>Ctrl : "User or null"
Ctrl->>CompM : "Create company with auto-currency"
CompM-->>Ctrl : "Company"
Ctrl->>UserM : "Create admin user"
UserM-->>Ctrl : "User"
Ctrl->>RoleM : "Create default roles"
RoleM-->>Ctrl : "Roles"
Ctrl->>AuthSvc : "Generate tokens"
AuthSvc-->>Ctrl : "Access/Refresh tokens"
Ctrl-->>Store : "Success response with tokens"
Store-->>FE : "Persist tokens and redirect"
```

**Diagram sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [auth.js:24-29](file://backend/routes/auth.js#L24-L29)
- [User.js:98-105](file://backend/models/User.js#L98-L105)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [Signup.jsx:89-104](file://frontend/src/pages/Auth/Signup.jsx#L89-L104)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

## Detailed Component Analysis

### Registration Flow (Signup)
End-to-end process:
- Frontend collects user and company details and sends a POST request to the signup endpoint
- Backend validates inputs and ensures uniqueness
- Backend creates a company with currency auto-detected from the country code
- Backend creates an admin user associated with the company
- Backend initializes default roles for the company
- Backend generates access and refresh tokens and returns user/company data

```mermaid
sequenceDiagram
participant Client as "Signup.jsx"
participant Store as "useAuthStore.js"
participant Router as "routes/auth.js"
participant Controller as "authController.js"
participant UserModel as "User.js"
participant CompanyModel as "Company.js"
participant RoleModel as "Role.js"
participant AuthService as "authService.js"
Client->>Store : "signup(userData)"
Store->>Router : "POST /api/auth/signup"
Router->>Controller : "signup()"
Controller->>Controller : "Validate inputs"
Controller->>Controller : "Check duplicate user"
Controller->>CompanyModel : "createWithAutoCurrency(name, country)"
CompanyModel-->>Controller : "Company"
Controller->>UserModel : "Create admin user with role=ADMIN"
UserModel-->>Controller : "User"
Controller->>RoleModel : "createDefaultRoles(companyId)"
RoleModel-->>Controller : "Roles"
Controller->>AuthService : "generateToken(userId)"
AuthService-->>Controller : "token"
Controller->>AuthService : "generateRefreshToken(userId)"
AuthService-->>Controller : "refreshToken"
Controller-->>Store : "Response with user, company, tokens"
Store-->>Client : "Persist tokens and redirect"
```

Practical examples:
- Registration request payload (keys and types):
  - email: string (required)
  - password: string (min 8 chars, required)
  - firstName: string (required)
  - lastName: string (required)
  - companyName: string (required)
  - country: string (2-letter uppercase country code, required)
- Registration response payload (on success):
  - success: boolean
  - data.user: { id, email, firstName, lastName, role, companyId }
  - data.company: { id, name, currency, country }
  - data.token: string
  - data.refreshToken: string

Security and validation highlights:
- Input validation via express-validator and Zod on the frontend
- Duplicate user prevention using unique email index
- Password hashing via bcrypt before saving
- Auto-currency detection using a country-to-currency mapping
- Default role assignment to ADMIN for the first user

**Diagram sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [auth.js:9-21](file://backend/routes/auth.js#L9-L21)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [Signup.jsx:76-85](file://frontend/src/pages/Auth/Signup.jsx#L76-L85)

**Section sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [auth.js:9-21](file://backend/routes/auth.js#L9-L21)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [constants.js:42-54](file://backend/config/constants.js#L42-L54)
- [Signup.jsx:76-104](file://frontend/src/pages/Auth/Signup.jsx#L76-L104)

### Login Flow
End-to-end process:
- Frontend submits email and password to the login endpoint
- Backend validates inputs, finds the user, checks activation status, and compares passwords
- On success, backend generates tokens and returns user/company data

```mermaid
sequenceDiagram
participant Client as "Login.jsx"
participant Store as "useAuthStore.js"
participant Router as "routes/auth.js"
participant Controller as "authController.js"
participant UserModel as "User.js"
participant AuthService as "authService.js"
Client->>Store : "login(credentials)"
Store->>Router : "POST /api/auth/login"
Router->>Controller : "login()"
Controller->>Controller : "Validate inputs"
Controller->>UserModel : "findOne({ email }).select('+password')"
UserModel-->>Controller : "User or null"
Controller->>Controller : "Check isActive"
Controller->>UserModel : "comparePassword(password)"
UserModel-->>Controller : "Boolean"
Controller->>AuthService : "generateToken(userId)"
AuthService-->>Controller : "token"
Controller->>AuthService : "generateRefreshToken(userId)"
AuthService-->>Controller : "refreshToken"
Controller-->>Store : "Response with user, tokens"
Store-->>Client : "Persist tokens and redirect"
```

Practical examples:
- Login request payload:
  - email: string (required)
  - password: string (required)
- Login response payload (on success):
  - success: boolean
  - data.user: { id, email, firstName, lastName, role, companyId, avatar }
  - data.token: string
  - data.refreshToken: string

Validation and error handling:
- Missing credentials return a 400 error
- Nonexistent user or invalid password return a 401 error
- Deactivated accounts return a 403 error
- Password comparison uses bcrypt

**Diagram sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [auth.js:18-21](file://backend/routes/auth.js#L18-L21)
- [User.js:87-90](file://backend/models/User.js#L87-L90)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

**Section sources**
- [authController.js:91-140](file://backend/controllers/authController.js#L91-L140)
- [auth.js:18-21](file://backend/routes/auth.js#L18-L21)
- [User.js:87-90](file://backend/models/User.js#L87-L90)
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)

### Data Models and Relationships
The User, Company, and Role models define the core data structures and associations used during registration and login.

```mermaid
erDiagram
COMPANY {
string name
string currency
string country
string logo
jsonb settings
boolean isActive
jsonb subscription
}
USER {
string email
string password
string firstName
string lastName
string role
objectid companyId
objectid managerId
number approvalLimit
string department
string avatar
boolean isActive
array permissions
date lastLogin
string resetPasswordToken
date resetPasswordExpire
}
ROLE {
objectid companyId
string name
string description
array permissions
number approvalLevel
boolean isSystemRole
string color
}
USER }o--|| COMPANY : "belongs to"
ROLE }o--|| COMPANY : "belongs to"
USER }o--o{ USER : "managerId -> USER"
```

Key points:
- Users belong to a Company via companyId
- Roles belong to a Company via companyId
- Users can have a managerId linking to another User
- Default roles are created per company with predefined permissions and approval levels

**Diagram sources**
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [Role.js:3-37](file://backend/models/Role.js#L3-L37)

**Section sources**
- [User.js:5-105](file://backend/models/User.js#L5-L105)
- [Company.js:4-101](file://backend/models/Company.js#L4-L101)
- [Role.js:3-108](file://backend/models/Role.js#L3-L108)

### Token Generation and Refresh
- Access tokens and refresh tokens are generated using JWT with secret keys configured in environment variables
- Tokens are verified in protected routes middleware
- Refresh endpoint currently generates a new access token placeholder

```mermaid
flowchart TD
Start(["Token Request"]) --> GenAccess["Generate Access Token"]
GenAccess --> GenRefresh["Generate Refresh Token"]
GenRefresh --> StoreTokens["Return tokens to client"]
StoreTokens --> UseAccess["Use Access Token for Protected Routes"]
UseAccess --> VerifyAccess["Verify Access Token in Middleware"]
VerifyAccess --> UseProtected["Allow Protected Route Access"]
StoreTokens --> UseRefresh["Client sends Refresh Token"]
UseRefresh --> GenNewAccess["Generate New Access Token"]
GenNewAccess --> UseAccess
```

**Diagram sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

**Section sources**
- [authService.js:5-24](file://backend/services/authService.js#L5-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [authController.js:55-58](file://backend/controllers/authController.js#L55-L58)
- [authController.js:117-119](file://backend/controllers/authController.js#L117-L119)
- [authController.js:239-257](file://backend/controllers/authController.js#L239-L257)

## Dependency Analysis
The authentication system exhibits clear separation of concerns:
- Routes depend on controllers for business logic
- Controllers depend on models for persistence and services for token operations
- Middleware depends on models and services for authorization and validation
- Frontend pages depend on the store, which encapsulates API interactions

```mermaid
graph LR
FE_Signup["Signup.jsx"] --> FE_Store["useAuthStore.js"]
FE_Login["Login.jsx"] --> FE_Store
FE_Store --> BE_Route["routes/auth.js"]
BE_Route --> BE_Ctrl["controllers/authController.js"]
BE_Ctrl --> BE_Model_User["models/User.js"]
BE_Ctrl --> BE_Model_Company["models/Company.js"]
BE_Ctrl --> BE_Model_Role["models/Role.js"]
BE_Ctrl --> BE_Svc_Auth["services/authService.js"]
BE_Ctrl --> BE_MW_Auth["middleware/auth.js"]
BE_Ctrl --> BE_MW_Error["middleware/errorHandler.js"]
BE_Svc_Auth --> BE_Consts["config/constants.js"]
```

**Diagram sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

**Section sources**
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Signup.jsx:1-301](file://frontend/src/pages/Auth/Signup.jsx#L1-L301)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)

## Performance Considerations
- Password hashing uses bcrypt with a cost suitable for balancing security and performance
- Token generation and verification are lightweight operations
- Company currency auto-detection uses a constant-time lookup from a mapping
- Default roles are created via upsert operations; batching reduces round-trips
- Frontend caching of connection status avoids repeated backend checks

Recommendations:
- Consider adding rate limiting for login/signup endpoints
- Cache frequently accessed company settings to reduce database queries
- Monitor token expiration and refresh token usage patterns

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common registration issues and resolutions:
- Missing required fields:
  - Symptom: 400 Bad Request with missing field indicators
  - Resolution: Ensure email, password (>=8), firstName, lastName, companyName, and country are provided
- Duplicate user:
  - Symptom: 400 Bad Request indicating user already exists
  - Resolution: Use a different email address
- Backend connectivity:
  - Symptom: Frontend cannot connect to backend
  - Resolution: Verify backend is running on the expected port and CORS settings allow requests
- Invalid or expired token:
  - Symptom: 401 Unauthorized on protected routes
  - Resolution: Refresh token or re-authenticate
- Account deactivated:
  - Symptom: 403 Forbidden on login
  - Resolution: Contact administrator to activate the account

Security considerations:
- Passwords are hashed before storage; never log raw passwords
- Tokens are signed with a secret; keep secrets secure and rotate periodically
- Use HTTPS in production to protect token transmission
- Validate and sanitize all inputs on both frontend and backend

**Section sources**
- [authController.js:17-25](file://backend/controllers/authController.js#L17-L25)
- [authController.js:27-32](file://backend/controllers/authController.js#L27-L32)
- [auth.js:15-20](file://backend/routes/auth.js#L15-L20)
- [auth.js:15-20](file://backend/routes/auth.js#L15-L20)
- [errorHandler.js:9-36](file://backend/middleware/errorHandler.js#L9-L36)
- [auth.js:15-20](file://backend/routes/auth.js#L15-L20)
- [auth.js:36-44](file://backend/middleware/auth.js#L36-L44)
- [authController.js:106-109](file://backend/controllers/authController.js#L106-L109)

## Conclusion
The authentication system provides a robust, secure, and user-friendly registration and login experience. It enforces strong input validation, prevents duplicate accounts, auto-configures company currency, assigns appropriate roles, and manages tokens securely. The frontend integrates seamlessly with backend APIs, offering clear feedback and error handling. Following the troubleshooting steps and security recommendations will help maintain a reliable and safe authentication flow.

[No sources needed since this section summarizes without analyzing specific files]