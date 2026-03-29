# Frontend Architecture

<cite>
**Referenced Files in This Document**
- [main.jsx](file://frontend/src/main.jsx)
- [App.jsx](file://frontend/src/App.jsx)
- [ARCHITECTURE.md](file://frontend/src/ARCHITECTURE.md)
- [package.json](file://frontend/package.json)
- [tailwind.config.js](file://frontend/tailwind.config.js)
- [globals.css](file://frontend/src/styles/globals.css)
- [Button.jsx](file://frontend/src/components/common/Button/Button.jsx)
- [index.js](file://frontend/src/store/index.js)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [api.js](file://frontend/src/services/api.js)
- [index.js](file://frontend/src/services/index.js)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
- [useExpenses.js](file://frontend/src/hooks/useExpenses.js)
- [vite.config.js](file://frontend/vite.config.js)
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
This document describes the React frontend architecture for the Reimbursement Management application. It focuses on the component-based design, enhanced folder structure, routing and authentication guards, role-based access control, state management with Zustand, service layer and API integration patterns, custom hooks, styling with TailwindCSS and glassmorphism, and performance optimization strategies. The goal is to provide a clear understanding of how the frontend is organized, how components interact, and how developers can extend and maintain the system effectively.

## Project Structure
The frontend follows a modular, feature-oriented structure with clear separation of concerns:
- Root entry points: main.jsx and App.jsx
- Pages organized by feature: Auth, Dashboard, Expenses, Approvals, Analytics
- Shared UI components under components/common and feature-specific components
- Service layer for API communication
- Zustand stores for state management
- Custom hooks for encapsulating logic
- Styles with TailwindCSS and glassmorphism utilities
- Vite configuration for development, proxying, and build

```mermaid
graph TB
subgraph "Entry"
M["main.jsx"]
A["App.jsx"]
end
subgraph "Routing"
R["React Router DOM"]
PR["ProtectedRoute"]
end
subgraph "Pages"
P1["Auth/Login.jsx"]
P2["Auth/Signup.jsx"]
P3["Dashboard/AdminDashboard.jsx"]
P4["Dashboard/ManagerDashboard.jsx"]
P5["Dashboard/EmployeeDashboard.jsx"]
P6["Expenses/ExpenseList.jsx"]
P7["Expenses/SubmitExpense.jsx"]
P8["Approvals/PendingApprovals.jsx"]
P9["Analytics/Overview.jsx"]
end
subgraph "Components"
C1["common/Button/Button.jsx"]
C2["common/Card/Card.jsx"]
C3["dashboard/StatsCard/StatsCard.jsx"]
end
subgraph "Services"
S1["services/api.js"]
S2["services/index.js"]
end
subgraph "Stores"
Z1["store/useAuthStore.js"]
Z2["store/index.js"]
end
subgraph "Hooks"
H1["hooks/useAuth.js"]
H2["hooks/useExpenses.js"]
end
subgraph "Styling"
T1["tailwind.config.js"]
G1["styles/globals.css"]
end
M --> A
A --> R
A --> PR
PR --> P1
PR --> P2
PR --> P3
PR --> P4
PR --> P5
PR --> P6
PR --> P7
PR --> P8
PR --> P9
A --> S1
S1 --> S2
S2 --> Z1
Z1 --> H1
H1 --> P3
H1 --> P4
H1 --> P5
A --> C1
A --> C2
A --> C3
T1 --> G1
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [ARCHITECTURE.md:1-279](file://frontend/src/ARCHITECTURE.md#L1-L279)

## Core Components
This section outlines the foundational building blocks of the frontend architecture.

- Entry and Routing
  - The application initializes in main.jsx and renders the root App component.
  - App.jsx defines public and protected routes, lazy-loading page components, and a ProtectedRoute component for authentication and role-based access control.
  - Suspense provides a loading fallback while routes are being loaded.

- Authentication and Authorization
  - useAuthStore manages user session, tokens, and authentication actions (login, signup, logout).
  - useAuth wraps Zustand store state and actions, adding computed helpers like hasRole, isAdmin, and isManager.
  - ProtectedRoute enforces authentication and role checks before rendering child routes.

- Service Layer and API Integration
  - services/api.js creates a centralized Axios instance with request/response interceptors for token injection, logging, and error handling.
  - services/index.js exposes feature-specific service modules (auth, expense, approval, analytics, company) that encapsulate CRUD operations and endpoint calls.

- State Management with Zustand
  - store/index.js re-exports all stores for easy consumption.
  - useAuthStore demonstrates the Zustand pattern: state, actions, and error handling, integrating with the service layer.

- Custom Hooks
  - useAuth provides a convenient interface to authentication state and actions.
  - useExpenses encapsulates expense-related state, actions, and computed helpers.

- Styling and Design System
  - tailwind.config.js extends Tailwind with custom colors, animations, and blur effects.
  - styles/globals.css defines glassmorphism utilities (.glass-panel, .glass-card, .glass-button, .glass-input) and global styles.

- Component Library
  - components/common/Button/Button.jsx demonstrates a reusable button component with variants, sizes, loading states, and optional icons.

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)

## Architecture Overview
The frontend architecture centers around a clean separation of concerns:
- Presentation layer: Pages and reusable components
- Business logic: Custom hooks
- State management: Zustand stores
- Data access: Service layer built on Axios with interceptors
- Routing and guards: React Router with ProtectedRoute
- Styling: TailwindCSS with glassmorphism design system

```mermaid
graph TB
UI["UI Layer<br/>Pages & Components"] --> Hooks["Custom Hooks<br/>useAuth, useExpenses"]
Hooks --> Stores["Zustand Stores<br/>useAuthStore, useExpenseStore"]
Stores --> Services["Service Layer<br/>services/index.js"]
Services --> API["Axios Instance<br/>services/api.js"]
API --> Backend["Backend API"]
Routes["Routing & Guards<br/>App.jsx + ProtectedRoute"] --> UI
Styling["TailwindCSS + Glassmorphism<br/>globals.css + tailwind.config.js"] --> UI
```

**Diagram sources**
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

## Detailed Component Analysis

### Routing and Authentication Guards
The routing system uses React Router DOM with lazy-loaded page components and a Suspense fallback. ProtectedRoute enforces:
- Authentication: redirects unauthenticated users to /login
- Role-based access: allows only specific roles to access certain routes
- Dynamic dashboard routing based on user role

```mermaid
sequenceDiagram
participant U as "User"
participant BR as "BrowserRouter"
participant PR as "ProtectedRoute"
participant AS as "useAuthStore"
participant SRV as "authService"
participant LS as "localStorage"
U->>BR : Navigate to protected route
BR->>PR : Render with allowedRoles check
PR->>AS : Read isAuthenticated and user
alt Not authenticated
PR-->>U : Redirect to /login
else Authenticated but insufficient role
PR-->>U : Redirect to /dashboard
else Authorized
PR-->>U : Render child component
end
U->>PR : Trigger login action
PR->>AS : login(credentials)
AS->>SRV : authService.login(credentials)
SRV->>LS : Save token and refreshToken
AS-->>PR : Set user, token, isAuthenticated
PR-->>U : Redirect to appropriate dashboard
```

**Diagram sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [useAuthStore.js:12-31](file://frontend/src/store/useAuthStore.js#L12-L31)
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

**Section sources**
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

### State Management with Zustand
Zustand stores encapsulate domain state and actions. The pattern includes:
- State: user, company, token, isAuthenticated, loading, error
- Actions: async operations that update state and handle errors
- Selectors: derived/computed values exposed via hooks

```mermaid
flowchart TD
Start(["Action invoked"]) --> SetLoading["Set loading=true and clear error"]
SetLoading --> CallService["Call service method"]
CallService --> Success{"Response OK?"}
Success --> |Yes| UpdateState["Update state with data"]
UpdateState --> ClearLoading["Set loading=false"]
Success --> |No| HandleError["Set error message and keep loading=false"]
ClearLoading --> End(["Render with updated state"])
HandleError --> End
```

**Diagram sources**
- [useAuthStore.js:12-31](file://frontend/src/store/useAuthStore.js#L12-L31)
- [useAuthStore.js:33-53](file://frontend/src/store/useAuthStore.js#L33-L53)
- [useAuthStore.js:55-65](file://frontend/src/store/useAuthStore.js#L55-L65)

**Section sources**
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)

### Service Layer and API Integration
The service layer abstracts HTTP requests and centralizes error handling:
- Centralized Axios instance with request/response interceptors
- Token injection via Authorization header
- Comprehensive error handling for 401, 403, 404, 500, and network errors
- Logging in development mode
- Connection testing utility

```mermaid
sequenceDiagram
participant UI as "UI Component"
participant Hook as "Custom Hook"
participant Store as "Zustand Store"
participant Svc as "Service Module"
participant AX as "Axios Instance"
participant INT as "Interceptors"
participant BE as "Backend"
UI->>Hook : Invoke action
Hook->>Store : Dispatch action
Store->>Svc : Call service method
Svc->>AX : Make HTTP request
AX->>INT : Request interceptor (add token, log)
INT->>BE : Forward request
BE-->>INT : Response
INT->>AX : Response interceptor (handle errors, log)
AX-->>Svc : Return data/error
Svc-->>Store : Return processed result
Store-->>Hook : Update state
Hook-->>UI : Render with new state
```

**Diagram sources**
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [useAuthStore.js:12-31](file://frontend/src/store/useAuthStore.js#L12-L31)

**Section sources**
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)

### Custom Hooks
Custom hooks provide a consistent interface to stores and encapsulate logic:
- useAuth: exposes authentication state, actions, and computed role checks
- useExpenses: exposes expense state, actions, and computed helpers

```mermaid
classDiagram
class useAuth {
+object user
+object company
+string token
+boolean isAuthenticated
+boolean loading
+string error
+login(credentials)
+signup(userData)
+logout()
+fetchCurrentUser()
+updateProfile(data)
+clearError()
+hasRole(roles)
+isAdmin
+isManager
}
class useExpenses {
+array expenses
+object currentExpense
+boolean loading
+string error
+object pagination
+object filters
+setFilters(filters)
+resetFilters()
+fetchExpenses(params)
+fetchMyExpenses(params)
+fetchExpenseById(id)
+createExpense(data)
+updateExpense(id,data)
+deleteExpense(id)
+uploadReceipt(id,file)
+clearCurrentExpense()
+clearError()
+getFilteredExpenses()
+getExpenseStats()
}
```

**Diagram sources**
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)

**Section sources**
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)

### Styling Approach: TailwindCSS and Glassmorphism
The styling system leverages TailwindCSS with a custom glassmorphism design:
- Tailwind configuration extends colors, animations, and blur utilities
- globals.css defines glass-like components (.glass-panel, .glass-card, .glass-button, .glass-input) with backdrop blur, borders, shadows, and transitions
- Utility classes enable consistent, theme-aligned UI components

```mermaid
flowchart TD
TW["Tailwind Config<br/>colors, animations, blur"] --> CSS["globals.css<br/>glass utilities"]
CSS --> Components["Components<br/>Button, Card, StatsCard"]
Components --> Pages["Pages<br/>Dashboard, Expenses, Approvals, Analytics"]
```

**Diagram sources**
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

**Section sources**
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

### Component Library: Reusable UI Patterns
Reusable components promote consistency and reduce duplication:
- Button component supports variants, sizes, loading, disabled states, icons, and full-width options
- Card component provides a base for content containers
- Feature-specific components (e.g., StatsCard) encapsulate dashboard widgets

```mermaid
classDiagram
class Button {
+children
+variant
+size
+loading
+disabled
+onClick()
+type
+className
+icon
+fullWidth
}
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)

## Dependency Analysis
The frontend relies on modern React ecosystem libraries and tools:
- React and React Router DOM for UI and routing
- Zustand for lightweight state management
- Axios for HTTP requests with interceptors
- TailwindCSS for utility-first styling
- Vite for build tooling, dev server, and proxy configuration

```mermaid
graph TB
R["React"] --> RR["React Router DOM"]
R --> Z["Zustand"]
R --> AX["Axios"]
AX --> API["services/api.js"]
Z --> STORES["store/*.js"]
RR --> APP["App.jsx"]
AX --> SERVICES["services/index.js"]
T["TailwindCSS"] --> STYLES["styles/globals.css"]
V["Vite"] --> CONFIG["vite.config.js"]
```

**Diagram sources**
- [package.json:11-26](file://frontend/package.json#L11-L26)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)

**Section sources**
- [package.json:1-38](file://frontend/package.json#L1-L38)
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)

## Performance Considerations
- Code Splitting and Lazy Loading
  - Routes are lazy-loaded to reduce initial bundle size and improve perceived performance.
  - Suspense provides a loading fallback during route transitions.

- Network Optimization
  - Centralized Axios instance with interceptors reduces duplication and improves error handling.
  - Timeout configured to prevent hanging requests.

- State Management Efficiency
  - Zustand stores minimize re-renders by updating only necessary slices of state.
  - Actions encapsulate async logic and error handling close to where data is used.

- Styling and Rendering
  - Tailwind utilities enable efficient styling without custom CSS bloat.
  - Glassmorphism effects are applied selectively to enhance UX without impacting performance.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Backend connectivity
  - Use the connection test utility to verify backend availability and receive user-friendly messages when the backend is unreachable.
- Authentication errors
  - Unauthorized responses automatically clear stored tokens and redirect to the login page.
  - Forbidden responses trigger permission-denied handling.
- Network errors
  - Network failures are logged with actionable hints to ensure the backend is running on the expected port.
- Development logging
  - Request and response logs are printed in development mode for easier debugging.

**Section sources**
- [api.js:98-113](file://frontend/src/services/api.js#L98-L113)
- [api.js:64-96](file://frontend/src/services/api.js#L64-L96)

## Conclusion
The frontend architecture employs a modular, scalable design with clear separation of concerns. Routing and guards ensure secure access, Zustand simplifies state management, the service layer centralizes API interactions, and TailwindCSS with glassmorphism delivers a cohesive UI. This foundation supports rapid feature development, maintainability, and a smooth developer experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Development Workflow Patterns
- Environment variables
  - API base URL is configurable via VITE_API_URL.
- Proxy configuration
  - Vite proxy forwards /api requests to the backend server for seamless local development.
- Build and preview
  - Scripts for dev, build, and preview streamline the development lifecycle.

**Section sources**
- [api.js:3-4](file://frontend/src/services/api.js#L3-L4)
- [vite.config.js:14-19](file://frontend/vite.config.js#L14-L19)
- [package.json:6-10](file://frontend/package.json#L6-L10)