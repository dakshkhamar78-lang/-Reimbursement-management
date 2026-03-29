# User Model

<cite>
**Referenced Files in This Document**
- [User.js](file://backend/models/User.js)
- [Role.js](file://backend/models/Role.js)
- [Company.js](file://backend/models/Company.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [auth.js](file://backend/middleware/auth.js)
- [authService.js](file://backend/services/authService.js)
- [userController.js](file://backend/controllers/userController.js)
- [users.js](file://backend/routes/users.js)
- [useUserStore.js](file://frontend/src/store/useUserStore.js)
- [userService.js](file://frontend/src/services/userService.js)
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
This document provides comprehensive data model documentation for the User model, focusing on entity definition, field specifications, validation rules, and operational behaviors. It covers the schema structure including email, password, personal information, role-based permissions, and company associations. It also documents the role enumeration system, permission inheritance, hierarchical relationships, the virtual fullName property, password hashing mechanism, authentication methods, field-level validation rules, indexing strategies, query optimization patterns, the findByCompany static method, and company-based filtering capabilities. Security considerations such as password encryption, selective field exposure, and access control patterns are addressed.

## Project Structure
The User model resides in the backend models directory and integrates with controllers, middleware, services, and configuration constants. Frontend components consume user-related APIs via a dedicated service and store.

```mermaid
graph TB
subgraph "Backend"
M_User["User Model<br/>backend/models/User.js"]
M_Role["Role Model<br/>backend/models/Role.js"]
M_Company["Company Model<br/>backend/models/Company.js"]
M_Expense["Expense Model<br/>backend/models/Expense.js"]
C_Consts["Constants<br/>backend/config/constants.js"]
MW_Auth["Auth Middleware<br/>backend/middleware/auth.js"]
S_Auth["Auth Service<br/>backend/services/authService.js"]
C_User["User Controller<br/>backend/controllers/userController.js"]
R_User["User Routes<br/>backend/routes/users.js"]
end
subgraph "Frontend"
F_Store["User Store<br/>frontend/src/store/useUserStore.js"]
F_Service["User Service<br/>frontend/src/services/userService.js"]
end
M_User --> M_Company
M_User --> M_Role
M_Expense --> M_User
C_User --> M_User
C_User --> M_Company
C_User --> M_Role
MW_Auth --> M_User
S_Auth --> C_User
R_User --> C_User
F_Store --> F_Service
F_Service --> R_User
```

**Diagram sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [userService.js:1-55](file://frontend/src/services/userService.js#L1-L55)

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [userService.js:1-55](file://frontend/src/services/userService.js#L1-L55)

## Core Components
- User Model: Defines the user entity with fields for identity, credentials, profile, role, company association, manager relationship, permissions, and lifecycle attributes.
- Role Model: Defines roles per company with permissions and approval levels.
- Company Model: Defines company-level settings and membership retrieval.
- Constants: Provides role enumerations and permission sets.
- Authentication and Authorization: Middleware and service utilities for JWT handling, role hierarchy, and permission checks.
- Controllers and Routes: Business logic for CRUD operations, filtering, pagination, and access control.
- Frontend Integration: Service and store for fetching and managing user data.

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [authService.js:1-57](file://backend/services/authService.js#L1-L57)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [userService.js:1-55](file://frontend/src/services/userService.js#L1-L55)

## Architecture Overview
The User model participates in a layered architecture:
- Data Access Layer: Mongoose models define schemas and indexes.
- Business Logic Layer: Controllers orchestrate operations and enforce access control.
- Presentation Layer: Frontend services and stores call backend endpoints.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant FS as "Frontend Service"
participant RS as "User Routes"
participant MC as "User Controller"
participant MM as "Mongoose Models"
participant DB as "MongoDB"
FE->>FS : "Call getUsers(filters)"
FS->>RS : "GET /api/users"
RS->>MC : "getUsers()"
MC->>MM : "User.find(query).populate(...).select(-password)"
MM->>DB : "Execute query with indexes"
DB-->>MM : "Results"
MM-->>MC : "Populated users"
MC-->>FS : "JSON response"
FS-->>FE : "Users data"
```

**Diagram sources**
- [users.js:28-38](file://backend/routes/users.js#L28-L38)
- [userController.js:6-64](file://backend/controllers/userController.js#L6-L64)
- [User.js:73-74](file://backend/models/User.js#L73-L74)
- [Company.js:90-96](file://backend/models/Company.js#L90-L96)

## Detailed Component Analysis

### User Schema Definition and Field Specifications
- Identity and Credentials
  - email: String, required, unique, lowercase, trimmed, indexed, validated by regex pattern.
  - password: String, required, minimum length constraint, hidden from selection by default.
- Personal Information
  - firstName: String, required, trimmed.
  - lastName: String, required, trimmed.
  - fullName: Virtual property combining firstName and lastName.
- Role and Permissions
  - role: Enumerated string, constrained to predefined roles, defaults to employee, indexed.
  - permissions: Array of strings for dynamic permissions.
  - approvalLimit: Number, default 0.
- Organization and Hierarchy
  - companyId: ObjectId referencing Company, indexed.
  - managerId: ObjectId referencing User (self-reference).
  - department: String.
  - avatar: String, default empty.
- Lifecycle and Security
  - isActive: Boolean, default true.
  - lastLogin: Date.
  - resetPasswordToken, resetPasswordExpire: Optional fields for password reset.
- Timestamps
  - createdAt, updatedAt managed automatically.

Indexing Strategy
- Compound index on { companyId: 1, role: 1 } for efficient company-role queries.
- Individual indexes on email, role, and companyId for filtered lookups.

Virtual Properties
- fullName: Computed from firstName and lastName.

Password Handling
- Pre-save hook hashes the password using a secure salt-and-hash mechanism before saving.
- Instance method compares candidate passwords against stored hash.

Static Methods
- findByCompany(companyId): Returns active users for a given company.

Field-Level Validation Rules
- Email: Required, unique, lowercase, trimmed, regex match.
- Password: Required, minimum length, hidden from queries by default.
- Names: Required, trimmed.
- Role: Enumerated value constrained to defined roles.
- Approval Limit: Numeric, non-negative.
- Department: Optional string.

Access Control Patterns
- Controllers enforce company-scoped access and role-based authorization.
- Middleware verifies JWT tokens and attaches user context.
- Selective field exposure: Passwords excluded from controller responses and population.

Security Considerations
- Password encryption: bcrypt-based hashing with salt generation.
- Selective field exposure: Passwords excluded via schema select and controller projections.
- Token-based authentication: JWT verification and refresh token generation utilities.
- Role hierarchy and permission checks: Utilities for enforcing access policies.

**Section sources**
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [User.js:73-100](file://backend/models/User.js#L73-L100)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [User.js:92-95](file://backend/models/User.js#L92-L95)
- [constants.js:1-5](file://backend/config/constants.js#L1-L5)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [authService.js:6-24](file://backend/services/authService.js#L6-L24)
- [authService.js:36-56](file://backend/services/authService.js#L36-L56)

### Role Enumeration System and Permission Inheritance
- Roles: ADMIN, MANAGER, EMPLOYEE defined centrally.
- Permission Matrix: Centralized mapping of permissions per role for authorization checks.
- Hierarchical Relationships: Role hierarchy enables comparative access control.

```mermaid
classDiagram
class RoleModel {
+string companyId
+string name
+string description
+string[] permissions
+number approvalLevel
+boolean isSystemRole
+string color
+createDefaultRoles(companyId)
+hasPermission(permission)
}
class UserModel {
+string email
+string password
+string firstName
+string lastName
+string role
+string[] permissions
+number approvalLimit
+string department
+string avatar
+boolean isActive
+date lastLogin
+string resetPasswordToken
+date resetPasswordExpire
+comparePassword(candidatePassword)
+fullName
+findByCompany(companyId)
}
RoleModel --> UserModel : "permissions influence access"
```

**Diagram sources**
- [Role.js:3-37](file://backend/models/Role.js#L3-L37)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [Role.js:100-103](file://backend/models/Role.js#L100-L103)
- [User.js:31-63](file://backend/models/User.js#L31-L63)
- [User.js:87-90](file://backend/models/User.js#L87-L90)
- [User.js:92-95](file://backend/models/User.js#L92-L95)
- [User.js:97-100](file://backend/models/User.js#L97-L100)

**Section sources**
- [constants.js:1-5](file://backend/config/constants.js#L1-L5)
- [constants.js:74-89](file://backend/config/constants.js#L74-L89)
- [authService.js:36-56](file://backend/services/authService.js#L36-L56)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [Role.js:100-103](file://backend/models/Role.js#L100-L103)

### Company Associations and Filtering Capabilities
- Company Reference: Users belong to a Company via companyId.
- Company Members: Company model exposes a method to retrieve active members with selective field exposure.
- Company-Based Filtering: Controllers filter users by companyId and optional role, department, activity status, and search terms.

```mermaid
sequenceDiagram
participant CM as "Company Model"
participant UM as "User Model"
participant UC as "User Controller"
CM->>UM : "Find users by companyId and isActive=true"
UM-->>CM : "Active users"
UC->>UM : "Find with filters and populate"
UM-->>UC : "Filtered users with managers and company"
```

**Diagram sources**
- [Company.js:90-96](file://backend/models/Company.js#L90-L96)
- [User.js:97-100](file://backend/models/User.js#L97-L100)
- [userController.js:13-44](file://backend/controllers/userController.js#L13-L44)

**Section sources**
- [Company.js:4-25](file://backend/models/Company.js#L4-L25)
- [Company.js:90-96](file://backend/models/Company.js#L90-L96)
- [User.js:37-41](file://backend/models/User.js#L37-L41)
- [User.js:97-100](file://backend/models/User.js#L97-L100)
- [userController.js:13-44](file://backend/controllers/userController.js#L13-L44)

### Authentication and Authorization Flow
- Token Verification: Middleware extracts Bearer token, verifies it, and attaches user without password.
- Role-Based Access: Routes restrict access to admins; individual endpoints enforce self-access or admin privileges.
- Permission Checks: Utilities validate required permissions for sensitive actions.

```mermaid
sequenceDiagram
participant Client as "Client"
participant MW as "Auth Middleware"
participant UM as "User Model"
participant RC as "User Controller"
Client->>MW : "Request with Authorization : Bearer ..."
MW->>MW : "verifyToken()"
MW->>UM : "findById(id).select(-password)"
UM-->>MW : "User without password"
MW->>RC : "Attach req.user and continue"
RC->>RC : "authorize('admin') or self-check"
RC-->>Client : "Response"
```

**Diagram sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [authService.js:17-24](file://backend/services/authService.js#L17-L24)
- [userController.js:69-94](file://backend/controllers/userController.js#L69-L94)

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [authService.js:17-24](file://backend/services/authService.js#L17-L24)
- [userController.js:69-94](file://backend/controllers/userController.js#L69-L94)

### Query Optimization Patterns and Indexes
- Compound Index: { companyId: 1, role: 1 } supports efficient company-role filtering.
- Individual Indexes: email, role, companyId improve filtered queries.
- Population and Projection: Controllers populate related fields and exclude passwords to reduce payload size.
- Pagination: Controllers implement skip/limit for scalable retrieval.

**Section sources**
- [User.js:73-74](file://backend/models/User.js#L73-L74)
- [userController.js:33-44](file://backend/controllers/userController.js#L33-L44)

### Frontend Integration and Usage
- Service Layer: Provides methods to fetch users, create/update/delete, and get statistics.
- Store Layer: Manages pagination, filters, and optimistic updates for user lists.

```mermaid
flowchart TD
Start(["User List View"]) --> Load["useUserStore.fetchUsers(filters)"]
Load --> Request["userService.getUsers(queryParams)"]
Request --> Backend["/api/users with filters"]
Backend --> Response["Paginated users without passwords"]
Response --> Update["useUserStore.set(users, pagination)"]
Update --> Render["Render user table"]
Render --> Action{"User performs action?"}
Action --> |Create/Update/Delete| Mutate["Optimistic UI update"]
Mutate --> End(["Done"])
Action --> |No| End
```

**Diagram sources**
- [useUserStore.js:40-67](file://frontend/src/store/useUserStore.js#L40-L67)
- [useUserStore.js:108-130](file://frontend/src/store/useUserStore.js#L108-L130)
- [userService.js:7-51](file://frontend/src/services/userService.js#L7-L51)
- [users.js:28-38](file://backend/routes/users.js#L28-L38)

**Section sources**
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [userService.js:1-55](file://frontend/src/services/userService.js#L1-L55)
- [users.js:1-41](file://backend/routes/users.js#L1-L41)

## Dependency Analysis
The User model depends on:
- Mongoose for schema definition and ODM operations.
- bcrypt for password hashing.
- Constants for role enumerations and permission sets.
- Company and Role models for associations and permissions.
- Middleware and services for authentication and authorization.

```mermaid
graph LR
U["User.js"] --> B["bcryptjs"]
U --> C["constants.js"]
U --> Co["Company.js"]
U --> R["Role.js"]
CU["userController.js"] --> U
CU --> Co
CU --> R
MW["auth.js"] --> U
AS["authService.js"] --> CU
RU["routes/users.js"] --> CU
```

**Diagram sources**
- [User.js:1-3](file://backend/models/User.js#L1-L3)
- [constants.js:1-5](file://backend/config/constants.js#L1-L5)
- [Company.js:1-2](file://backend/models/Company.js#L1-L2)
- [Role.js:1-2](file://backend/models/Role.js#L1-L2)
- [userController.js:1-4](file://backend/controllers/userController.js#L1-L4)
- [auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [authService.js:1-3](file://backend/services/authService.js#L1-L3)
- [users.js:1-4](file://backend/routes/users.js#L1-L4)

**Section sources**
- [User.js:1-3](file://backend/models/User.js#L1-L3)
- [userController.js:1-4](file://backend/controllers/userController.js#L1-L4)
- [auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [authService.js:1-3](file://backend/services/authService.js#L1-L3)
- [users.js:1-4](file://backend/routes/users.js#L1-L4)

## Performance Considerations
- Indexes: Compound index on { companyId, role } accelerates company-role filtering; individual indexes on email, role, and companyId support targeted queries.
- Projections: Exclude password fields from queries to minimize payload size.
- Population: Populate only necessary fields to avoid heavy joins.
- Pagination: Use skip/limit to handle large datasets efficiently.
- Virtuals: fullName computed on-the-fly; consider caching if frequently accessed in large lists.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication Failures: Verify token presence and validity; ensure JWT secret and expiration are configured.
- Authorization Errors: Confirm user belongs to the same company and possesses required role or permissions.
- Password Hashing Issues: Ensure pre-save hook executes and salt rounds are appropriate.
- Query Performance: Confirm indexes exist and queries leverage compound indexes for company-role filtering.
- Data Exposure: Verify select(-password) is applied in controllers and population excludes sensitive fields.

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [User.js:73-74](file://backend/models/User.js#L73-L74)
- [userController.js:36-39](file://backend/controllers/userController.js#L36-L39)

## Conclusion
The User model defines a robust, secure, and scalable foundation for user management within the organization. Its schema enforces strong validation, leverages indexing for performance, and integrates tightly with role-based permissions and company associations. Authentication and authorization mechanisms ensure secure access control, while frontend integration provides efficient data management with pagination and filtering.