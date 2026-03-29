# Role-Based Access Control (RBAC)

<cite>
**Referenced Files in This Document**
- [Role.js](file://backend/models/Role.js)
- [User.js](file://backend/models/User.js)
- [constants.js](file://backend/config/constants.js)
- [auth.js](file://backend/middleware/auth.js)
- [authController.js](file://backend/controllers/authController.js)
- [userController.js](file://backend/controllers/userController.js)
- [companyController.js](file://backend/controllers/companyController.js)
- [auth.js](file://backend/routes/auth.js)
- [users.js](file://backend/routes/users.js)
- [authService.js](file://backend/services/authService.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [Company.js](file://backend/models/Company.js)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [ManagerDashboard.jsx](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx)
- [EmployeeDashboard.jsx](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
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
This document explains the Role-Based Access Control (RBAC) implementation in the Reimbursement Management system. It covers the three-tier role hierarchy (Admin, Manager, Employee), role definitions, permissions, and access levels. It documents role assignment during user registration, role validation in controllers, and middleware-based permission checking. Practical examples demonstrate role-based route protection, permission verification, and access control patterns. The document also addresses role inheritance, permission combinations, dynamic role management, the relationship between User and Role models, default role creation, role-based company management, and guidance for extending the RBAC system.

## Project Structure
The RBAC implementation spans models, middleware, controllers, routes, services, and frontend dashboards:
- Models define User and Role entities and their relationships to Company.
- Middleware enforces authentication and role/permission checks.
- Controllers implement business logic with role-aware access control.
- Routes bind endpoints to controllers and apply middleware guards.
- Services provide token handling and role hierarchy utilities.
- Frontend dashboards reflect role-based UI affordances.

```mermaid
graph TB
subgraph "Backend"
M_User["User Model"]
M_Role["Role Model"]
M_Company["Company Model"]
MW_Auth["Auth Middleware"]
C_Auth["Auth Controller"]
C_User["User Controller"]
C_Company["Company Controller"]
C_Expense["Expense Controller"]
C_Approval["Approval Controller"]
S_Auth["Auth Service"]
R_Auth["Auth Routes"]
R_Users["Users Routes"]
end
subgraph "Frontend"
F_Admin["Admin Dashboard"]
F_Manager["Manager Dashboard"]
F_Employee["Employee Dashboard"]
F_Hook["useAuth Hook"]
end
M_User --> M_Company
M_Role --> M_Company
MW_Auth --> C_Auth
MW_Auth --> C_User
MW_Auth --> C_Company
MW_Auth --> C_Expense
MW_Auth --> C_Approval
S_Auth --> C_Auth
R_Auth --> C_Auth
R_Users --> C_User
F_Admin --> F_Hook
F_Manager --> F_Hook
F_Employee --> F_Hook
```

**Diagram sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)

**Section sources**
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [auth.js:1-32](file://backend/routes/auth.js#L1-L32)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)

## Core Components
- Role model defines company-scoped roles with permissions, approval levels, and system role flags.
- User model stores role, company association, manager reference, and optional direct permissions.
- Constants define the canonical roles and permissions used across the system.
- Middleware provides protect, authorize, and hasPermission guards.
- Controllers implement role-aware logic and enforce access policies.
- Services support token generation/verification and role hierarchy checks.
- Routes attach middleware to endpoints and expose role-based APIs.

Key implementation highlights:
- Default roles are created per company via Role.createDefaultRoles.
- Role assignment occurs during signup where the first user becomes Admin.
- Middleware authorize(...) restricts routes to allowed roles.
- Middleware hasPermission(...) validates granular permissions stored on users.
- Controllers implement role-based filtering and ownership checks.

**Section sources**
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [authService.js:36-56](file://backend/services/authService.js#L36-L56)
- [authController.js:41-53](file://backend/controllers/authController.js#L41-L53)

## Architecture Overview
The RBAC architecture integrates authentication, authorization, and role enforcement across the backend and frontend:

```mermaid
sequenceDiagram
participant Client as "Client App"
participant Routes as "Express Routes"
participant MW as "Auth Middleware"
participant Ctrl as "Controllers"
participant Models as "Models"
participant Service as "Auth Service"
Client->>Routes : "HTTP Request"
Routes->>MW : "apply protect()"
MW->>Service : "verifyToken()"
Service-->>MW : "decoded payload"
MW->>Models : "find User by id"
Models-->>MW : "User without password"
MW->>Ctrl : "attach req.user and next()"
alt Role-based route
Ctrl->>MW : "authorize(...)"
MW-->>Ctrl : "allow or 403"
else Permission-based route
Ctrl->>MW : "hasPermission()"
MW-->>Ctrl : "allow or 403"
end
Ctrl->>Models : "business operations"
Models-->>Ctrl : "data"
Ctrl-->>Client : "Response"
```

**Diagram sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:51-74](file://backend/middleware/auth.js#L51-L74)
- [authService.js:18-24](file://backend/services/authService.js#L18-L24)
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [userController.js:9-64](file://backend/controllers/userController.js#L9-L64)

## Detailed Component Analysis

### Role Model and Default Roles
The Role model encapsulates:
- Company scoping via companyId
- Name uniqueness per company
- Permissions array for granular capabilities
- Approval level for hierarchical approval chains
- System role flag and color metadata
- Helper to check permissions and static creation of default roles

Default roles created per company:
- Admin: Full system access
- Manager: Team-level approvals and reporting
- Employee: Own expense submission and viewing

```mermaid
classDiagram
class Role {
+string companyId
+string name
+string description
+string[] permissions
+number approvalLevel
+boolean isSystemRole
+string color
+hasPermission(permission) bool
+createDefaultRoles(companyId) Role[]
}
class Company {
+string name
+string currency
+string country
}
Role --> Company : "references"
```

**Diagram sources**
- [Role.js:3-40](file://backend/models/Role.js#L3-L40)
- [Role.js:43-98](file://backend/models/Role.js#L43-L98)
- [Company.js:4-20](file://backend/models/Company.js#L4-L20)

**Section sources**
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)

### User Model and Role Assignment
The User model includes:
- Role enum with defaults
- Company association
- Optional direct permissions array
- Methods for password hashing and comparison
- Company-scoped queries

Role assignment during registration:
- First user created is Admin
- Default roles created immediately after company creation

```mermaid
classDiagram
class User {
+string email
+string password
+string firstName
+string lastName
+string role
+string companyId
+string managerId
+number approvalLimit
+string[] permissions
+comparePassword(candidate) bool
}
User --> Company : "references"
User --> User : "managerId"
```

**Diagram sources**
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [User.js:77-90](file://backend/models/User.js#L77-L90)
- [authController.js:41-49](file://backend/controllers/authController.js#L41-L49)

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)

### Middleware: Authentication and Authorization
The auth middleware provides:
- protect: Extracts Bearer token, verifies it, attaches user to request
- authorize: Allows only specified roles
- hasPermission: Validates presence of a specific permission on the user

```mermaid
flowchart TD
Start(["Route Entry"]) --> Protect["Apply protect()"]
Protect --> Token{"Token present?"}
Token --> |No| Deny401["401 Not Authorized"]
Token --> |Yes| Verify["Verify JWT"]
Verify --> Valid{"Valid?"}
Valid --> |No| Deny401
Valid --> |Yes| LoadUser["Load User (no password)"]
LoadUser --> RoleCheck{"authorize()?"}
RoleCheck --> |No| Deny403["403 Forbidden"]
RoleCheck --> |Yes| PermCheck{"hasPermission()?"}
PermCheck --> |No| Deny403
PermCheck --> |Yes| Next["Call Controller"]
Deny401 --> End(["Exit"])
Deny403 --> End
Next --> End
```

**Diagram sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:51-74](file://backend/middleware/auth.js#L51-L74)

**Section sources**
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)

### Controllers: Role-Aware Access Control
Controllers implement role-based logic:
- Auth controller: Registration creates Admin and default roles
- User controller: Admin-only endpoints; ownership checks for self
- Expense controller: Role-based visibility and ownership checks
- Approval controller: Manager/Admin access to approvals and workflows
- Company controller: Admin-only role management endpoints

```mermaid
sequenceDiagram
participant Client as "Client"
participant Route as "Users Route"
participant MW as "protect + authorize"
participant Ctrl as "UserController"
participant DB as "MongoDB"
Client->>Route : "GET /api/users"
Route->>MW : "apply protect + authorize('admin')"
MW-->>Route : "allow"
Route->>Ctrl : "getUsers()"
Ctrl->>DB : "find users by companyId"
DB-->>Ctrl : "users"
Ctrl-->>Client : "200 OK"
```

**Diagram sources**
- [users.js:28-38](file://backend/routes/users.js#L28-L38)
- [userController.js:9-64](file://backend/controllers/userController.js#L9-L64)

**Section sources**
- [authController.js:11-86](file://backend/controllers/authController.js#L11-L86)
- [userController.js:9-64](file://backend/controllers/userController.js#L9-L64)
- [expenseController.js:124-187](file://backend/controllers/expenseController.js#L124-L187)
- [approvalController.js:8-23](file://backend/controllers/approvalController.js#L8-L23)
- [companyController.js:104-144](file://backend/controllers/companyController.js#L104-L144)

### Frontend Dashboards and Role-Based UI
Frontend dashboards render different UI affordances based on user role:
- AdminDashboard: Full administrative actions
- ManagerDashboard: Team and approval views
- EmployeeDashboard: Personal expense management

The useAuth hook exposes hasRole, isAdmin, and isManager helpers for UI decisions.

```mermaid
graph TB
UAH["useAuth Hook"]
AD["Admin Dashboard"]
MD["Manager Dashboard"]
ED["Employee Dashboard"]
UAH --> AD
UAH --> MD
UAH --> ED
```

**Diagram sources**
- [useAuth.js:24-35](file://frontend/src/hooks/useAuth.js#L24-L35)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)

**Section sources**
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [EmployeeDashboard.jsx:1-140](file://frontend/src/pages/Dashboard/EmployeeDashboard.jsx#L1-L140)

## Dependency Analysis
The RBAC system exhibits clear separation of concerns:
- Models depend on Mongoose and constants for enums.
- Controllers depend on models and services.
- Middleware depends on models and services.
- Routes depend on controllers and middleware.
- Frontend depends on auth store and hooks.

```mermaid
graph LR
Models["Models"] --> Controllers["Controllers"]
Services["Services"] --> Controllers
Middleware["Middleware"] --> Controllers
Routes["Routes"] --> Controllers
Controllers --> Frontend["Frontend"]
```

**Diagram sources**
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authController.js:1-258](file://backend/controllers/authController.js#L1-L258)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)

## Performance Considerations
- Indexes on company-scoped fields (User.companyId, Role.companyId) improve query performance.
- Role and permission checks are O(1) array lookups; keep permissions arrays concise.
- Middleware runs early to fail fast on invalid tokens or insufficient roles.
- Prefer role-based filtering in controllers to minimize data transfer.

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized on protected routes: Verify Bearer token presence and validity.
- 403 Forbidden on role-gated routes: Confirm user role matches allowed roles.
- Permission denied errors: Ensure user has the required permission in the permissions array.
- Ownership violations: Controllers enforce ownership checks; verify userId/companyId logic.
- Default roles missing: Confirm Role.createDefaultRoles is invoked after company creation.

**Section sources**
- [auth.js:15-47](file://backend/middleware/auth.js#L15-L47)
- [auth.js:53-73](file://backend/middleware/auth.js#L53-L73)
- [userController.js:162-166](file://backend/controllers/userController.js#L162-L166)
- [expenseController.js:203-206](file://backend/controllers/expenseController.js#L203-L206)

## Conclusion
The system implements a robust, company-scoped RBAC with three-tier roles, default role provisioning, and middleware-driven authorization. Controllers enforce role-based filtering and ownership checks, while services support token handling and role hierarchy. The frontend reflects role-aware UI affordances. This foundation supports extension with custom roles, dynamic permissions, and advanced approval workflows.

## Appendices

### Role Definitions and Permissions Matrix
- Admin
  - Permissions: manage_company, manage_users, manage_workflows, view_all_expenses, approve_all_expenses
  - Access: Full system control
- Manager
  - Permissions: approve_expenses, view_team_expenses, submit_expenses, view_own_expenses
  - Access: Team-level approvals and reporting
- Employee
  - Permissions: submit_expenses, view_own_expenses
  - Access: Own expense lifecycle

**Section sources**
- [constants.js:74-89](file://backend/config/constants.js#L74-L89)
- [Role.js:44-84](file://backend/models/Role.js#L44-L84)

### Practical Examples

- Role-based route protection
  - Admin-only endpoint pattern: protect + authorize('admin')
  - Example route binding: [users.js:32-38](file://backend/routes/users.js#L32-L38)

- Permission verification
  - Middleware guard: [auth.js:64-74](file://backend/middleware/auth.js#L64-L74)
  - Controller usage: [userController.js:80-84](file://backend/controllers/userController.js#L80-L84)

- Access control patterns
  - Ownership checks: [expenseController.js:313-315](file://backend/controllers/expenseController.js#L313-L315)
  - Role-based filtering: [expenseController.js:133-144](file://backend/controllers/expenseController.js#L133-L144)

- Dynamic role management
  - Create custom roles: [companyController.js:108-127](file://backend/controllers/companyController.js#L108-L127)
  - List roles: [companyController.js:129-143](file://backend/controllers/companyController.js#L129-L143)

- Extending RBAC
  - Add new permissions to constants and update default roles
  - Extend middleware to support new permission checks
  - Update controllers to incorporate new permission gates

**Section sources**
- [users.js:28-38](file://backend/routes/users.js#L28-L38)
- [auth.js:64-74](file://backend/middleware/auth.js#L64-L74)
- [userController.js:80-84](file://backend/controllers/userController.js#L80-L84)
- [expenseController.js:133-144](file://backend/controllers/expenseController.js#L133-L144)
- [companyController.js:108-143](file://backend/controllers/companyController.js#L108-L143)