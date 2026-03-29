# Routing & Navigation

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
- [ErrorBoundary.jsx](file://frontend/src/components/ErrorBoundary.jsx)
- [Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [ManagerDashboard.jsx](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx)
- [EmployeeDashboard.jsx](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx)
- [package.json](file://frontend/package.json)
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
This document explains the React Router-based navigation system used in the Reimbursement Management application. It covers route configuration with lazy loading, protected routes with role-based access control, dynamic route rendering, authentication guards, redirect logic, programmatic navigation, route-based code splitting, loading states, error boundaries, and practical patterns for breadcrumbs, navigation menus, and responsive navigation.

## Project Structure
The routing system is centered around a single-page application built with React Router v6. The application bootstraps via the main entry point and renders the routing tree inside a browser router. Authentication state is managed in a Zustand store and consumed by the routing layer to enforce access control and dynamic dashboards.

```mermaid
graph TB
Main["main.jsx<br/>Entry Point"] --> App["App.jsx<br/>Router Tree"]
App --> Browser["BrowserRouter"]
Browser --> RoutesNode["Routes"]
RoutesNode --> Public["Public Routes<br/>/login, /signup"]
RoutesNode --> Protected["Protected Routes<br/>/dashboard, /expenses, /approvals, /analytics"]
Protected --> RoleDash["Dynamic Dashboards<br/>Admin/Manager/Employee"]
App --> Suspense["Suspense<br/>Loading Fallback"]
App --> ErrorBoundary["ErrorBoundary<br/>Global Error Handling"]
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:42-127](file://frontend/src/App.jsx#L42-L127)

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:42-127](file://frontend/src/App.jsx#L42-L127)

## Core Components
- Router container and route tree: The application wraps the routing tree with a browser router and defines public and protected routes.
- ProtectedRoute component: Enforces authentication and optional role checks before allowing access to protected content.
- Dynamic dashboard rendering: Renders role-specific dashboards under a single route path.
- Global error boundary: Wraps the app to gracefully handle rendering errors.
- Loading fallback: Provides a spinner-based fallback during route transitions and lazy-loaded chunks.

Key implementation references:
- Router and route tree: [App.jsx:42-127](file://frontend/src/App.jsx#L42-L127)
- ProtectedRoute component: [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- Dynamic dashboards: [App.jsx:61-74](file://frontend/src/App.jsx#L61-L74)
- Error boundary: [ErrorBoundary.jsx:1-134](file://frontend/src/components/ErrorBoundary.jsx#L1-L134)
- Loading fallback: [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)

**Section sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [App.jsx:42-127](file://frontend/src/App.jsx#L42-L127)
- [ErrorBoundary.jsx:1-134](file://frontend/src/components/ErrorBoundary.jsx#L1-L134)
- [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)

## Architecture Overview
The routing architecture enforces authentication and role-based access control centrally. Public routes are available to unauthenticated users, while protected routes are gated by the ProtectedRoute component. Protected routes also support allowedRoles arrays to restrict access to admins and managers. Dynamic dashboards are rendered based on the authenticated user’s role.

```mermaid
sequenceDiagram
participant U as "User"
participant BR as "BrowserRouter"
participant RT as "Routes"
participant PR as "ProtectedRoute"
participant DS as "Dashboard Selector"
participant AD as "AdminDashboard"
participant MD as "ManagerDashboard"
participant ED as "EmployeeDashboard"
U->>BR : Navigate to "/dashboard"
BR->>RT : Match route
RT->>PR : Render ProtectedRoute
PR->>PR : Check isAuthenticated
alt Not authenticated
PR-->>U : Redirect to "/login"
else Authenticated
PR->>PR : Check allowedRoles (if any)
alt Role not allowed
PR-->>U : Redirect to "/dashboard"
else Role allowed
PR->>DS : Render role-specific dashboard
alt user.role === "admin"
DS-->>AD : Render AdminDashboard
else user.role === "manager"
DS-->>MD : Render ManagerDashboard
else
DS-->>ED : Render EmployeeDashboard
end
end
end
```

**Diagram sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [App.jsx:61-74](file://frontend/src/App.jsx#L61-L74)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)

## Detailed Component Analysis

### ProtectedRoute Component
The ProtectedRoute component encapsulates authentication and role checks:
- Authentication check: Redirects to the login route if the user is not authenticated.
- Role-based access: If allowedRoles is provided, the route is restricted to those roles; otherwise, it redirects to the dashboard.
- Children rendering: Returns the wrapped content if access is granted.

```mermaid
flowchart TD
Start(["Enter ProtectedRoute"]) --> CheckAuth["Check isAuthenticated"]
CheckAuth --> AuthOK{"Authenticated?"}
AuthOK --> |No| ToLogin["Redirect to /login"]
AuthOK --> |Yes| CheckRole["Check allowedRoles (optional)"]
CheckRole --> RoleOK{"Role allowed?"}
RoleOK --> |No| ToDash["Redirect to /dashboard"]
RoleOK --> |Yes| RenderChildren["Render children"]
ToLogin --> End(["Exit"])
ToDash --> End
RenderChildren --> End
```

**Diagram sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

**Section sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)

### Authentication Guards and Redirect Logic
- Public routes: /login and /signup redirect authenticated users to /dashboard.
- Protected routes: /dashboard, /expenses, /expenses/new, /approvals, /analytics are guarded by ProtectedRoute.
- Default and catch-all: "/" redirects to "/dashboard"; "*" also redirects to "/dashboard".

```mermaid
flowchart TD
Root(["/"]) --> Dash["/dashboard"]
Dash --> AuthCheck["ProtectedRoute"]
AuthCheck --> |Not Authenticated| Login["/login"]
AuthCheck --> |Authenticated| RoleCheck["allowedRoles?"]
RoleCheck --> |Denied| Dash2["/dashboard"]
RoleCheck --> |Allowed| Content["Render Content"]
Any["Any other path (*)"] --> Dash3["/dashboard"]
```

**Diagram sources**
- [App.jsx:51-58](file://frontend/src/App.jsx#L51-L58)
- [App.jsx:60-121](file://frontend/src/App.jsx#L60-L121)

**Section sources**
- [App.jsx:51-58](file://frontend/src/App.jsx#L51-L58)
- [App.jsx:60-121](file://frontend/src/App.jsx#L60-L121)

### Dynamic Route Rendering by Role
Under the "/dashboard" path, the application dynamically selects the appropriate dashboard based on the user’s role:
- Admin: AdminDashboard
- Manager: ManagerDashboard
- Employee: EmployeeDashboard

```mermaid
graph LR
D["/dashboard"] --> Sel["Select Dashboard by Role"]
Sel --> A["AdminDashboard"]
Sel --> M["ManagerDashboard"]
Sel --> E["EmployeeDashboard"]
```

**Diagram sources**
- [App.jsx:61-74](file://frontend/src/App.jsx#L61-L74)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)

**Section sources**
- [App.jsx:61-74](file://frontend/src/App.jsx#L61-L74)

### Programmatic Navigation
Programmatic navigation is used after successful authentication:
- On login success, the application navigates to "/dashboard".
- Various pages use Link components for declarative navigation (e.g., quick actions to submit expenses, view approvals, analytics).

References:
- Programmatic navigation after login: [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)
- Declarative navigation in dashboards: [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102), [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141), [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

**Section sources**
- [Login.jsx:27-35](file://frontend/src/pages/Auth/Login.jsx#L27-L35)
- [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102)
- [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141)
- [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

### Route-Based Code Splitting and Lazy Loading
- The application imports page components directly at the top level to enable bundler-level code splitting.
- Suspense is used to show a loading fallback during route transitions and chunk loading.

References:
- Page imports for lazy loading: [App.jsx:6-15](file://frontend/src/App.jsx#L6-L15)
- Suspense and fallback: [App.jsx:46-48](file://frontend/src/App.jsx#L46-L48), [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)

**Section sources**
- [App.jsx:6-15](file://frontend/src/App.jsx#L6-L15)
- [App.jsx:46-48](file://frontend/src/App.jsx#L46-L48)
- [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)

### Loading States and Error Boundaries
- Loading fallback: A spinner-based fallback is shown while routes are loading or during Suspense boundaries.
- Error boundary: A global error boundary catches rendering errors and offers reset and refresh actions.

References:
- Loading fallback: [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)
- Error boundary: [ErrorBoundary.jsx:1-134](file://frontend/src/components/ErrorBoundary.jsx#L1-L134)

**Section sources**
- [App.jsx:17-25](file://frontend/src/App.jsx#L17-L25)
- [ErrorBoundary.jsx:1-134](file://frontend/src/components/ErrorBoundary.jsx#L1-L134)

### Navigation Patterns, Parameters, and Query Strings
- Current implementation uses absolute paths and Link components for navigation.
- There are no explicit route parameters or query string handling demonstrated in the routing tree.
- Programmatic navigation uses relative paths to "/dashboard" and "/expenses/new".

References:
- Programmatic navigation: [Login.jsx:31](file://frontend/src/pages/Auth/Login.jsx#L31)
- Declarative navigation: [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102), [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141), [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

**Section sources**
- [Login.jsx:31](file://frontend/src/pages/Auth/Login.jsx#L31)
- [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102)
- [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141)
- [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

### Breadcrumbs, Navigation Menus, and Responsive Patterns
- Breadcrumb pattern: Not implemented in the routing tree; breadcrumbs would require a separate component that derives path segments and builds links.
- Navigation menus: Implemented via Link components within dashboards for quick actions and internal navigation.
- Responsive patterns: Tailwind classes are used for responsive layouts; no specific responsive navigation component is present in the routing layer.

References:
- Internal navigation via Link: [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102), [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141), [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

**Section sources**
- [AdminDashboard.jsx:91-102](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L91-L102)
- [ManagerDashboard.jsx:135-141](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L135-L141)
- [EmployeeDashboard.jsx:127-133](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L127-L133)

## Dependency Analysis
The routing system depends on:
- React Router v6 for routing primitives (BrowserRouter, Routes, Route, Navigate, useNavigate).
- Zustand store for authentication state and actions.
- ErrorBoundary for global error handling.
- Suspense for loading fallbacks.

```mermaid
graph TB
RRD["react-router-dom"] --> App["App.jsx"]
ZS["zustand"] --> Store["useAuthStore.js"]
Store --> App
EB["ErrorBoundary.jsx"] --> App
Susp["Suspense"] --> App
App --> Pages["Page Components"]
```

**Diagram sources**
- [package.json:11-26](file://frontend/package.json#L11-L26)
- [App.jsx:1-4](file://frontend/src/App.jsx#L1-L4)
- [useAuthStore.js:1-2](file://frontend/src/store/useAuthStore.js#L1-L2)
- [ErrorBoundary.jsx:1-2](file://frontend/src/components/ErrorBoundary.jsx#L1-L2)

**Section sources**
- [package.json:11-26](file://frontend/package.json#L11-L26)
- [App.jsx:1-4](file://frontend/src/App.jsx#L1-L4)
- [useAuthStore.js:1-2](file://frontend/src/store/useAuthStore.js#L1-L2)
- [ErrorBoundary.jsx:1-2](file://frontend/src/components/ErrorBoundary.jsx#L1-L2)

## Performance Considerations
- Route-based code splitting: Importing page components at the top leverages bundler splitting; keep components small and avoid importing heavy libraries at the top-level.
- Suspense fallback: Use lightweight spinners and minimal DOM to reduce perceived latency.
- Conditional rendering: Avoid heavy computations in route renderers; defer to page components.
- Error boundaries: Prevent cascading failures and improve resilience.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Infinite redirect loops:
  - Ensure isAuthenticated reflects the presence of a stored token.
  - Verify that ProtectedRoute checks occur after authentication state is hydrated.
- Role mismatch leading to redirect:
  - Confirm that allowedRoles align with user role values.
  - Check that user role is populated after login.
- Blank screen during navigation:
  - Confirm Suspense fallback is visible while routes are loading.
  - Verify that lazy-loaded chunks are bundled correctly.
- Global rendering errors:
  - Use the error boundary to capture and reset state.
  - Inspect console logs for derived error info.

**Section sources**
- [App.jsx:27-40](file://frontend/src/App.jsx#L27-L40)
- [App.jsx:46-48](file://frontend/src/App.jsx#L46-L48)
- [ErrorBoundary.jsx:13-21](file://frontend/src/components/ErrorBoundary.jsx#L13-L21)

## Conclusion
The routing system provides a clean separation between public and protected areas, with centralized authentication and role checks. Dynamic dashboards offer role-specific experiences under a single route path. The combination of Suspense, error boundaries, and programmatic navigation delivers a robust and user-friendly experience. Extending the system with route parameters, query strings, breadcrumbs, and responsive navigation components is straightforward given the current architecture.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Authentication store and helpers:
  - Authentication store actions and state: [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
  - Authentication computed helpers and auto-fetch: [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)

**Section sources**
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)