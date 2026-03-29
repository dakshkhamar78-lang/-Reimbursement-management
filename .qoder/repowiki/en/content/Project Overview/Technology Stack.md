# Technology Stack

<cite>
**Referenced Files in This Document**
- [backend/package.json](file://backend/package.json)
- [frontend/package.json](file://frontend/package.json)
- [backend/server.js](file://backend/server.js)
- [backend/config/database.js](file://backend/config/database.js)
- [backend/config/constants.js](file://backend/config/constants.js)
- [backend/services/currencyService.js](file://backend/services/currencyService.js)
- [backend/services/ocrService.js](file://backend/services/ocrService.js)
- [backend/middleware/auth.js](file://backend/middleware/auth.js)
- [backend/controllers/authController.js](file://backend/controllers/authController.js)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/tailwind.config.js](file://frontend/tailwind.config.js)
- [frontend/src/main.jsx](file://frontend/src/main.jsx)
- [frontend/src/hooks/useAuth.js](file://frontend/src/hooks/useAuth.js)
- [frontend/src/store/useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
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
This document provides a comprehensive technology stack overview for the Reimbursement Management platform. It covers backend technologies (Node.js 18+, Express.js, MongoDB/Mongoose, JWT authentication, bcryptjs, express-validator, Tesseract.js, exchangerate-api.com, Helmet, CORS, compression, rate limiting, and sanitization) and frontend technologies (React 18, Vite, Three.js via @react-three/fiber and @react-three/drei, Zustand, React Router v6, TailwindCSS with custom glassmorphism styling, Framer Motion, React Hook Form + Zod, and Axios). It also includes version compatibility, integration patterns, and the rationale behind each technology choice.

## Project Structure
The project follows a clear separation of concerns:
- Backend: Node.js/Express API with modular routing, middleware, controllers, services, and models.
- Frontend: React 18 SPA built with Vite, organized into components, hooks, stores, services, and pages.

```mermaid
graph TB
subgraph "Backend"
S["server.js"]
R["routes/index.js"]
M1["middleware/auth.js"]
M2["middleware/errorHandler.js"]
C1["controllers/authController.js"]
C2["controllers/*"]
SV1["services/currencyService.js"]
SV2["services/ocrService.js"]
CFG["config/database.js"]
CON["config/constants.js"]
end
subgraph "Frontend"
V["vite.config.js"]
TW["tailwind.config.js"]
MAIN["src/main.jsx"]
H1["src/hooks/useAuth.js"]
ST["src/store/useAuthStore.js"]
API["src/services/api.js"]
end
MAIN --> API
API --> S
S --> R
R --> C1
R --> C2
C1 --> SV1
C1 --> SV2
S --> CFG
S --> M1
S --> M2
V --> API
TW --> MAIN
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/routes/index.js](file://backend/routes/index.js)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/services/currencyService.js:1-106](file://backend/services/currencyService.js#L1-L106)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [frontend/tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/store/useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)

**Section sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [frontend/tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)

## Core Components
This section documents the core backend and frontend technologies, their versions, and integration patterns.

### Backend Technologies
- Node.js 18+: The runtime environment for the backend API.
- Express.js: Web framework for building REST APIs with middleware support.
- MongoDB with Mongoose ODM: Database connectivity and object modeling.
- JWT Authentication: Stateless authentication using JSON Web Tokens.
- bcryptjs: Password hashing for secure credential storage.
- express-validator: Validation chain for request data.
- Tesseract.js: OCR engine for extracting text from receipts.
- exchangerate-api.com: Currency conversion rates with caching.
- Security Libraries:
  - Helmet: HTTP security headers.
  - CORS: Cross-origin resource sharing configuration.
  - express-rate-limit: Rate limiting for API endpoints.
  - express-mongo-sanitize: Sanitization against NoSQL injection.
  - compression: Response compression for bandwidth optimization.
- Additional Utilities:
  - dotenv: Environment variable management.
  - multer: File upload handling.
  - serverless-http: AWS Lambda compatibility.
  - nodemailer: Email notifications.

Version compatibility and integration highlights:
- Express 4.x with modern middleware pipeline.
- Mongoose 8.x for robust schema validation and connection handling.
- Tesseract.js 5.x for efficient OCR processing.
- Axios 1.x for HTTP client integrations.
- Helmet 7.x, CORS 2.x, and compression 1.x for security and performance.

**Section sources**
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [backend/services/currencyService.js:1-106](file://backend/services/currencyService.js#L1-L106)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)

### Frontend Technologies
- React 18: Component-based UI with concurrent features.
- Vite: Fast build tool and dev server with HMR.
- Three.js via @react-three/fiber and @react-three/drei: 3D graphics and interactive scenes.
- Zustand: Lightweight state management with minimal boilerplate.
- React Router v6: Declarative routing with nested routes and hooks.
- TailwindCSS: Utility-first CSS with custom glassmorphism and animations.
- Framer Motion: Animation library for gestures and page transitions.
- React Hook Form + Zod: Performant forms with schema-based validation.
- Axios: HTTP client with interceptors for auth and error handling.

Version compatibility and integration highlights:
- React 18 with strict mode and concurrent rendering.
- Vite 5.x with React plugin and proxy configuration.
- Zustand 4.x for global store with selectors and actions.
- Tailwind 3.x with custom theme extensions for glassmorphism.
- Framer Motion 10.x for smooth animations.
- React Hook Form 7.x with @hookform/resolvers and Zod 3.x.

**Section sources**
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [frontend/tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [frontend/src/main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/store/useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Architecture Overview
The system follows a classic client-server architecture:
- The frontend (React 18/Vite) communicates with the backend (Express) via Axios interceptors.
- The backend enforces security with Helmet, CORS, rate limiting, sanitization, and JWT-based authentication.
- Data persistence is handled by MongoDB/Mongoose, while external services provide OCR and currency conversion.

```mermaid
graph TB
FE["Frontend (React 18)<br/>Vite + Zustand + Axios"]
RT["React Router v6"]
TM["TailwindCSS + Glassmorphism"]
THREE["Three.js + @react-three/fiber + @react-three/drei"]
FM["Framer Motion"]
BE["Backend (Express)<br/>Helmet + CORS + Rate Limit + Sanitization"]
AUTH["JWT Auth Middleware"]
DB["MongoDB + Mongoose"]
OCR["Tesseract.js (OCR)"]
CUR["exchangerate-api.com (Currency)"]
FE --> RT
FE --> TM
FE --> THREE
FE --> FM
FE --> BE
BE --> AUTH
BE --> DB
BE --> OCR
BE --> CUR
```

**Diagram sources**
- [backend/server.js:1-80](file://backend/server.js#L1-L80)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [backend/services/currencyService.js:1-106](file://backend/services/currencyService.js#L1-L106)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)

## Detailed Component Analysis

### Backend Authentication Flow
The authentication flow integrates JWT, bcrypt, and express-validator:
- Controllers handle signup/login/getMe/updateProfile/changePassword/refresh-token.
- Middleware protects routes and authorizes roles/permissions.
- Services manage token generation and password comparison.

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant API as "Express Routes"
participant Ctrl as "authController.js"
participant MW as "auth.js (protect/authorize)"
participant Model as "User Model"
participant JWT as "jsonwebtoken/bcryptjs"
Client->>API : "POST /api/auth/login"
API->>Ctrl : "login()"
Ctrl->>Model : "findOne({ email }).select('+password')"
Model-->>Ctrl : "User with hashed password"
Ctrl->>JWT : "comparePassword()"
Ctrl->>JWT : "generateToken()/generateRefreshToken()"
Ctrl-->>API : "{ token, refreshToken, user }"
API-->>Client : "200 OK"
Client->>API : "GET /api/auth/me (with Bearer)"
API->>MW : "protect()"
MW->>JWT : "verifyToken()"
MW->>Model : "findById(decoded.id).select('-password')"
Model-->>MW : "User"
MW-->>API : "Attach req.user"
API-->>Client : "200 OK { user }"
```

**Diagram sources**
- [backend/controllers/authController.js:88-140](file://backend/controllers/authController.js#L88-L140)
- [backend/middleware/auth.js:5-48](file://backend/middleware/auth.js#L5-L48)
- [backend/models/User.js](file://backend/models/User.js)
- [backend/services/authService.js](file://backend/services/authService.js)

**Section sources**
- [backend/controllers/authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [backend/middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)

### Currency Conversion Service
The currency service integrates with exchangerate-api.com, caches rates, and provides conversion utilities.

```mermaid
flowchart TD
Start(["convertAmount(amount, from, to)"]) --> GetRate["getConversionRate(from, to)"]
GetRate --> SameCur{"from == to?"}
SameCur --> |Yes| Ret1["return 1"]
SameCur --> |No| CheckCache["check cache expiry"]
CheckCache --> CacheHit{"cached and valid?"}
CacheHit --> |Yes| ReturnCache["return cached rate"]
CacheHit --> |No| CheckKey{"has valid API key?"}
CheckKey --> |No| Warn["warn and return 1"]
CheckKey --> |Yes| Fetch["axios.get(latest rates)"]
Fetch --> Success{"response.success?"}
Success --> |Yes| Cache["cache(rate) and expiry"]
Cache --> ReturnRate["return rate"]
Success --> |No| Fallback["fallback to 1 and warn"]
ReturnCache --> Calc["amount * rate"]
ReturnRate --> Calc
Warn --> Calc
Fallback --> Calc
Calc --> Round["parseFloat(2 decimals)"]
Round --> ReturnObj["return { original, converted, rate }"]
```

**Diagram sources**
- [backend/services/currencyService.js:12-64](file://backend/services/currencyService.js#L12-L64)

**Section sources**
- [backend/services/currencyService.js:1-106](file://backend/services/currencyService.js#L1-L106)
- [backend/config/constants.js:32-54](file://backend/config/constants.js#L32-L54)

### OCR Receipt Processing
The OCR service initializes a Tesseract worker, recognizes text from images, and parses merchant/date/total/items.

```mermaid
flowchart TD
Init(["initializeWorker()"]) --> WorkerReady{"worker exists?"}
WorkerReady --> |No| CreateW["Tesseract.createWorker('eng')"]
WorkerReady --> |Yes| Ready["return existing worker"]
CreateW --> Ready
Proc(["processReceipt(imagePath)"]) --> InitW["initializeWorker()"]
InitW --> Recognize["worker.recognize(imagePath)"]
Recognize --> Parse["parseReceiptText(text)"]
Parse --> Extract["extractMerchant/extractDate/extractTotal/extractLineItems"]
Extract --> Result["return { merchant, date, total, items, rawText, confidence }"]
```

**Diagram sources**
- [backend/services/ocrService.js:9-44](file://backend/services/ocrService.js#L9-L44)

**Section sources**
- [backend/services/ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)

### Frontend Authentication Store and Hooks
Zustand manages authentication state, persisting tokens in localStorage and delegating API calls to Axios.

```mermaid
flowchart TD
Store["useAuthStore.js"] --> Login["login(credentials)"]
Store --> Signup["signup(userData)"]
Store --> Logout["logout()"]
Store --> Fetch["fetchCurrentUser()"]
Store --> Update["updateProfile(profileData)"]
Hooks["useAuth.js"] --> HasRole["hasRole() / isAdmin / isManager"]
Hooks --> AutoFetch["useEffect(fetchCurrentUser)"]
API["api.js (Axios)"] --> Interceptors["request/response interceptors"]
Interceptors --> Backend["Express API"]
Login --> Interceptors
Signup --> Interceptors
Logout --> Interceptors
Fetch --> Interceptors
Update --> Interceptors
```

**Diagram sources**
- [frontend/src/store/useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)

**Section sources**
- [frontend/src/store/useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [frontend/src/hooks/useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [frontend/src/services/api.js:1-116](file://frontend/src/services/api.js#L1-L116)

### Frontend Build and Proxy Configuration
Vite provides fast development with hot module replacement and proxies API requests to the backend during development.

```mermaid
flowchart TD
Dev["Vite Dev Server (port 5173)"] --> Proxy["proxy '/api' -> http://localhost:4000"]
Build["vite build"] --> Out["dist/ (production)"]
Alias["@ alias -> ./src"]
```

**Diagram sources**
- [frontend/vite.config.js:12-20](file://frontend/vite.config.js#L12-L20)

**Section sources**
- [frontend/vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)

### TailwindCSS Theming and Glassmorphism
Custom color palette, backdrop blur, and animations enable a modern UI with glass-like effects.

```mermaid
flowchart TD
Theme["tailwind.config.js"] --> Extend["theme.extend"]
Extend --> Colors["primary/secondary/accent"]
Extend --> Backdrop["backdropBlur.xs"]
Extend --> Anim["animation.float/pulse-slow"]
Extend --> Keyframes["keyframes.float"]
```

**Diagram sources**
- [frontend/tailwind.config.js:7-38](file://frontend/tailwind.config.js#L7-L38)

**Section sources**
- [frontend/tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

## Dependency Analysis
The backend and frontend maintain loose coupling through HTTP APIs and shared constants.

```mermaid
graph LR
subgraph "Backend Dependencies"
E["express"]
M["mongoose"]
B["bcryptjs"]
J["jsonwebtoken"]
H["helmet"]
C["cors"]
V["express-validator"]
T["tesseract.js"]
A["axios"]
R["express-rate-limit"]
S["express-mongo-sanitize"]
Z["compression"]
end
subgraph "Frontend Dependencies"
RX["react"]
RDOM["react-dom"]
RR["react-router-dom"]
ZD["zustand"]
RF["@react-three/fiber"]
RD["@react-three/drei"]
TH["three"]
FM["framer-motion"]
RH["react-hook-form"]
ZD2["zod"]
AX["axios"]
end
E --> AX
RX --> AX
AX --> E
```

**Diagram sources**
- [backend/package.json:22-39](file://backend/package.json#L22-L39)
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)

**Section sources**
- [backend/package.json:1-44](file://backend/package.json#L1-L44)
- [frontend/package.json:1-38](file://frontend/package.json#L1-L38)

## Performance Considerations
- Backend:
  - Helmet and compression reduce security overhead and payload size.
  - Rate limiting prevents abuse; sanitization mitigates injection risks.
  - Mongoose connection pooling and indexing (schema design) improve DB performance.
- Frontend:
  - Vite's optimized bundling and tree-shaking reduce bundle size.
  - Zustand minimizes re-renders with selector-based subscriptions.
  - Tailwind utilities avoid runtime CSS generation overhead.

## Troubleshooting Guide
Common issues and resolutions:
- Backend startup and database connection:
  - Ensure MONGODB_URI is set; verify connection logs and error handling.
- Authentication failures:
  - Confirm JWT secret and expiration settings; check token presence in Authorization header.
- CORS errors:
  - Verify FRONTEND_URL and credentials flag in CORS configuration.
- Rate limiting:
  - Adjust RATE_LIMIT_WINDOW_MS and RATE_LIMIT_MAX_REQUESTS environment variables.
- Currency conversion:
  - Provide a valid EXCHANGE_RATE_API_KEY; fallback to 1:1 rate occurs without a key.
- OCR processing:
  - Ensure Tesseract worker initialization succeeds; validate image paths and formats.
- Frontend API connectivity:
  - Confirm Vite proxy targets the correct backend port; check Axios interceptors for token injection.

**Section sources**
- [backend/server.js:28-53](file://backend/server.js#L28-L53)
- [backend/config/database.js:1-18](file://backend/config/database.js#L1-L18)
- [backend/services/currencyService.js:26-30](file://backend/services/currencyService.js#L26-L30)
- [backend/services/ocrService.js:10-15](file://backend/services/ocrService.js#L10-L15)
- [frontend/vite.config.js:14-18](file://frontend/vite.config.js#L14-L18)
- [frontend/src/services/api.js:14-38](file://frontend/src/services/api.js#L14-L38)

## Conclusion
The Reimbursement Management platform leverages a modern, scalable stack:
- Backend: Node.js/Express with robust security middleware, MongoDB/Mongoose for data, and specialized services for OCR and currency conversion.
- Frontend: React 18/Vite with state management via Zustand, routing via React Router, and a polished UI with TailwindCSS, glassmorphism, and animations.
This combination ensures maintainability, performance, and extensibility for enterprise-grade expense management.