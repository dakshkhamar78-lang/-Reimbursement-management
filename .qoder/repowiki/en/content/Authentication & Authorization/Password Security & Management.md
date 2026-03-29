# Password Security & Management

<cite>
**Referenced Files in This Document**
- [User.js](file://backend/models/User.js)
- [authController.js](file://backend/controllers/authController.js)
- [authService.js](file://backend/services/authService.js)
- [auth.js](file://backend/middleware/auth.js)
- [auth.js](file://backend/routes/auth.js)
- [constants.js](file://backend/config/constants.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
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

## Introduction
This document explains the password security implementation in the backend, focusing on bcrypt-based hashing, password validation, secure comparison, password change workflows, and password reset token generation. It also covers security considerations such as salt generation, hash cost factors, timing attack mitigation, policy enforcement, error handling, and best practices for managing passwords securely.

## Project Structure
The password security features span several layers:
- Model layer defines the User schema, pre-save hashing, and password comparison.
- Controller layer implements authentication, password change, and token refresh.
- Service layer provides JWT and password reset token utilities.
- Middleware enforces route protection and validates requests.
- Routes define endpoints and validation rules.
- Configuration centralizes roles and policies.
- Security middleware and error handling support robust operation.

```mermaid
graph TB
subgraph "Model Layer"
U["User.js<br/>Schema, pre-save hash, comparePassword"]
end
subgraph "Controller Layer"
AC["authController.js<br/>login, changePassword, refreshToken"]
end
subgraph "Service Layer"
AS["authService.js<br/>JWT, password reset token"]
end
subgraph "Middleware"
AM["auth.js<br/>protect, authorize, validate"]
end
subgraph "Routes"
AR["auth.js<br/>signup, login, change-password, refresh"]
end
subgraph "Config"
C["constants.js<br/>roles, permissions"]
end
subgraph "Security & Error"
EH["errorHandler.js"]
SV["server.js<br/>security middleware"]
end
AR --> AC
AC --> U
AC --> AS
AM --> AC
AC --> C
SV --> AR
SV --> EH
```

**Diagram sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-50](file://backend/middleware/errorHandler.js#L1-L50)
- [server.js:1-80](file://backend/server.js#L1-L80)

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-50](file://backend/middleware/errorHandler.js#L1-L50)
- [server.js:1-80](file://backend/server.js#L1-L80)

## Core Components
- Password hashing with bcryptjs: Implemented via a Mongoose pre-save hook that generates a salt and hashes the password before saving.
- Secure password comparison: Uses bcrypt.compare to compare candidate passwords against stored hashes, mitigating timing attacks.
- Password change workflow: Requires current password verification, then updates the password field and saves.
- Password reset token generation: Produces a cryptographically random token and a SHA-256 hash for secure storage.
- Validation pipeline: Express-validator rules enforce minimum length and presence checks; middleware aggregates validation errors.
- Token-based authentication: JWT tokens are generated and verified; refresh token handling is present but requires further implementation.

Key implementation references:
- Hashing and comparison: [User.js:76-90](file://backend/models/User.js#L76-L90)
- Password change: [authController.js:204-234](file://backend/controllers/authController.js#L204-L234)
- Reset token generation: [authService.js:26-34](file://backend/services/authService.js#L26-L34)
- Validation rules: [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- Request validation middleware: [auth.js:76-99](file://backend/middleware/auth.js#L76-L99)

**Section sources**
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [authController.js:204-234](file://backend/controllers/authController.js#L204-L234)
- [authService.js:26-34](file://backend/services/authService.js#L26-L34)
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [auth.js:76-99](file://backend/middleware/auth.js#L76-L99)

## Architecture Overview
The password lifecycle spans request validation, model persistence, cryptographic operations, and response handling.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Routes/auth.js"
participant Ctrl as "authController.js"
participant Model as "User.js"
participant Service as "authService.js"
Client->>Route : "POST /api/auth/login"
Route->>Ctrl : "login()"
Ctrl->>Model : "findOne({ email }).select('+password')"
Model-->>Ctrl : "User with password"
Ctrl->>Model : "comparePassword(clearText)"
Model-->>Ctrl : "boolean match"
Ctrl->>Service : "generateToken(userId)"
Service-->>Ctrl : "JWT"
Ctrl-->>Client : "{ token, user }"
```

**Diagram sources**
- [auth.js:18-25](file://backend/routes/auth.js#L18-L25)
- [authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [User.js:87-90](file://backend/models/User.js#L87-L90)
- [authService.js:5-15](file://backend/services/authService.js#L5-L15)

## Detailed Component Analysis

### Password Hashing with bcryptjs
- Salt generation: A salt is generated with a configurable cost factor during pre-save hooks.
- Hash computation: The plaintext password is hashed using the generated salt.
- Storage: Only the hash is persisted; the original password is never stored.
- Timing attack resistance: bcrypt.compare is used for comparisons, which is designed to be constant-time.

```mermaid
flowchart TD
Start(["Pre-save Hook"]) --> CheckMod["Check if password is modified"]
CheckMod --> |No| Next["Skip hashing"]
CheckMod --> |Yes| GenSalt["Generate salt (cost factor)"]
GenSalt --> HashPwd["Hash password with salt"]
HashPwd --> SaveDoc["Save document"]
Next --> End(["Exit"])
SaveDoc --> End
```

**Diagram sources**
- [User.js:76-85](file://backend/models/User.js#L76-L85)

**Section sources**
- [User.js:76-85](file://backend/models/User.js#L76-L85)

### Password Validation Requirements
- Minimum length: Passwords must be at least eight characters long.
- Presence checks: Email and password fields are required for login; both current and new passwords are required for change-password.
- Input normalization: Emails are normalized to lowercase and trimmed.
- Validation aggregation: express-validator collects and reports validation errors.

```mermaid
flowchart TD
Req(["Request Received"]) --> Validate["Run express-validator rules"]
Validate --> HasErr{"Has validation errors?"}
HasErr --> |Yes| SendErr["Return 400 with field errors"]
HasErr --> |No| Proceed["Proceed to controller logic"]
SendErr --> End(["Exit"])
Proceed --> End
```

**Diagram sources**
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [auth.js:76-99](file://backend/middleware/auth.js#L76-L99)

**Section sources**
- [auth.js:8-21](file://backend/routes/auth.js#L8-L21)
- [auth.js:76-99](file://backend/middleware/auth.js#L76-L99)

### Secure Password Comparison
- Constant-time comparison: The comparePassword method uses bcrypt.compare to avoid timing leaks.
- Controlled exposure: Passwords are only selected when needed (e.g., during login and password change).
- Error handling: Mismatches return unauthorized responses without leaking information.

```mermaid
sequenceDiagram
participant Ctrl as "authController.js"
participant Model as "User.js"
Ctrl->>Model : "comparePassword(input)"
Model-->>Ctrl : "true/false"
alt Match
Ctrl-->>Ctrl : "Authenticate user"
else No match
Ctrl-->>Ctrl : "Reject with 401"
end
```

**Diagram sources**
- [authController.js:111-115](file://backend/controllers/authController.js#L111-L115)
- [authController.js:217-221](file://backend/controllers/authController.js#L217-L221)
- [User.js:87-90](file://backend/models/User.js#L87-L90)

**Section sources**
- [authController.js:111-115](file://backend/controllers/authController.js#L111-L115)
- [authController.js:217-221](file://backend/controllers/authController.js#L217-L221)
- [User.js:87-90](file://backend/models/User.js#L87-L90)

### Password Change Process
- Current password verification: The controller fetches the user with password selection and compares the provided current password.
- New password validation: Enforced by route-level validation rules (minimum length).
- Secure update: On success, the controller assigns the new password and saves the document, triggering the pre-save hash.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Routes/auth.js"
participant Ctrl as "authController.js"
participant Model as "User.js"
Client->>Route : "PUT /api/auth/change-password"
Route->>Ctrl : "changePassword()"
Ctrl->>Model : "findById(req.user.id).select('+password')"
Model-->>Ctrl : "User"
Ctrl->>Model : "comparePassword(current)"
Model-->>Ctrl : "match?"
alt Match
Ctrl->>Model : "set password = new"
Model->>Model : "pre-save hash"
Model-->>Ctrl : "saved"
Ctrl-->>Client : "Success"
else No match
Ctrl-->>Client : "401 Current password is incorrect"
end
```

**Diagram sources**
- [auth.js:28](file://backend/routes/auth.js#L28)
- [authController.js:204-234](file://backend/controllers/authController.js#L204-L234)
- [User.js:76-85](file://backend/models/User.js#L76-L85)

**Section sources**
- [auth.js:28](file://backend/routes/auth.js#L28)
- [authController.js:204-234](file://backend/controllers/authController.js#L204-L234)
- [User.js:76-85](file://backend/models/User.js#L76-L85)

### Password Reset Token Generation
- Cryptographically random token: Generated using a secure random source.
- Secure storage: A hashed version of the token is stored alongside the user record to prevent plaintext exposure.
- Token lifetime: The model includes fields for reset tokens and expiration; controller logic for storing and validating tokens is available in the service module.

```mermaid
flowchart TD
Gen["Generate random token"] --> Hash["SHA-256 hash"]
Hash --> Store["Store hashed token + expiry"]
Store --> Verify["On reset: verify hash"]
Verify --> Clear["Clear token fields after use"]
```

**Diagram sources**
- [authService.js:26-34](file://backend/services/authService.js#L26-L34)
- [User.js:67-68](file://backend/models/User.js#L67-L68)

**Section sources**
- [authService.js:26-34](file://backend/services/authService.js#L26-L34)
- [User.js:67-68](file://backend/models/User.js#L67-L68)

### Practical Examples
- Password strength requirement: Minimum eight characters enforced by route validation rules.
- Hash generation: Occurs automatically on save via the pre-save hook with a configured cost factor.
- Password reset scenario: Generate a reset token and hashed token, store them on the user, and later verify the hashed token to allow resets.

References:
- [auth.js:10](file://backend/routes/auth.js#L10)
- [User.js:76-85](file://backend/models/User.js#L76-L85)
- [authService.js:26-34](file://backend/services/authService.js#L26-L34)

**Section sources**
- [auth.js:10](file://backend/routes/auth.js#L10)
- [User.js:76-85](file://backend/models/User.js#L76-L85)
- [authService.js:26-34](file://backend/services/authService.js#L26-L34)

## Dependency Analysis
- bcryptjs: Provides salt generation and hashing/verification primitives.
- jsonwebtoken: Handles JWT creation and verification for authentication and refresh flows.
- express-validator: Validates request payloads and aggregates errors.
- Security middleware: Helmet, compression, rate limiting, and data sanitization reduce attack surface.

```mermaid
graph LR
Pkg["package.json<br/>dependencies"] --> B["bcryptjs"]
Pkg --> J["jsonwebtoken"]
Pkg --> E["express-validator"]
Pkg --> H["helmet"]
Pkg --> R["express-rate-limit"]
Pkg --> M["express-mongo-sanitize"]
Pkg --> C["compression"]
U["User.js"] --> B
AC["authController.js"] --> J
AC --> U
AS["authService.js"] --> J
AS --> B
AM["auth.js"] --> J
AM --> U
AR["auth.js (routes)"] --> AC
SV["server.js"] --> H
SV --> R
SV --> M
SV --> C
```

**Diagram sources**
- [package.json:22-38](file://backend/package.json#L22-L38)
- [User.js:2](file://backend/models/User.js#L2)
- [authController.js:1-6](file://backend/controllers/authController.js#L1-L6)
- [authService.js:1](file://backend/services/authService.js#L1)
- [auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [auth.js:1-2](file://backend/routes/auth.js#L1-L2)
- [server.js:28-47](file://backend/server.js#L28-L47)

**Section sources**
- [package.json:22-38](file://backend/package.json#L22-L38)
- [User.js:2](file://backend/models/User.js#L2)
- [authController.js:1-6](file://backend/controllers/authController.js#L1-L6)
- [authService.js:1](file://backend/services/authService.js#L1)
- [auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [auth.js:1-2](file://backend/routes/auth.js#L1-L2)
- [server.js:28-47](file://backend/server.js#L28-L47)

## Performance Considerations
- Hash cost factor: The pre-save hook uses a fixed cost factor; consider tuning based on hardware and latency targets.
- Constant-time comparison: Using bcrypt.compare ensures timing-insensitive checks.
- Validation overhead: express-validator adds minimal overhead and improves error clarity.
- Security middleware: Rate limiting and sanitization improve resilience without heavy computational cost.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid credentials during login: Returned when user lookup fails or password mismatch occurs; ensure email normalization and correct password input.
- Account deactivated: Login rejects inactive accounts; activate the account before attempting login.
- Current password incorrect: Password change endpoint returns unauthorized if the provided current password does not match.
- Validation errors: Missing or invalid fields produce structured error arrays; review client payload against validation rules.
- Token errors: JWT errors are handled centrally; verify secret configuration and token expiry.

**Section sources**
- [authController.js:100-115](file://backend/controllers/authController.js#L100-L115)
- [authController.js:217-221](file://backend/controllers/authController.js#L217-L221)
- [auth.js:76-99](file://backend/middleware/auth.js#L76-L99)
- [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)

## Conclusion
The backend implements robust password security using bcryptjs for hashing and comparison, enforces strong validation rules, and provides a secure password change workflow. Additional improvements include implementing password reset controller logic and strengthening refresh token verification. The combination of bcrypt, constant-time comparisons, and layered validation establishes a solid foundation for secure authentication.