# Database Design

<cite>
**Referenced Files in This Document**
- [User.js](file://backend/models/User.js)
- [Expense.js](file://backend/models/Expense.js)
- [Company.js](file://backend/models/Company.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Role.js](file://backend/models/Role.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [constants.js](file://backend/config/constants.js)
- [database.js](file://backend/config/database.js)
- [userController.js](file://backend/controllers/userController.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [companyController.js](file://backend/controllers/companyController.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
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
This document describes the MongoDB database design and schema architecture for the Reimbursement Management system. It focuses on the entity-relationship model among User, Expense, Company, and ApprovalFlow collections, detailing schema definitions, field validations, indexes, and relationships. It also covers Mongoose ODM implementation, virtual properties, population strategies, data modeling decisions, normalization considerations, query optimization patterns, seed data structure defaults, and migration strategies. Security considerations, data encryption, and backup/recovery procedures are addressed to ensure robustness and operational continuity.

## Project Structure
The backend follows a layered architecture with models, controllers, services, routes, and configuration. The database layer is implemented via Mongoose ODM with strongly typed schemas and indexes optimized for frequent queries. Controllers orchestrate population and filtering strategies, while services encapsulate domain logic such as approval workflows and analytics aggregation.

```mermaid
graph TB
subgraph "Backend Layer"
CFG["Config<br/>database.js, constants.js"]
MOD["Models<br/>User.js, Expense.js, Company.js, ApprovalFlow.js, Role.js,<br/>ExpenseAnalytics.js, UserPerformance.js"]
CTL["Controllers<br/>userController.js, expenseController.js,<br/>companyController.js, approvalController.js"]
SRV["Services<br/>approvalEngineService.js, currencyService.js, ocrService.js"]
RT["Routes<br/>index.js and route files"]
APP["Express App<br/>server.js"]
end
APP --> CFG
APP --> RT
RT --> CTL
CTL --> MOD
CTL --> SRV
MOD --> MOD
```

**Diagram sources**
- [database.js:1-18](file://backend/config/database.js#L1-L18)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [userController.js:1-323](file://backend/controllers/userController.js#L1-L323)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [server.js:1-80](file://backend/server.js#L1-L80)

**Section sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [package.json:1-44](file://backend/package.json#L1-L44)

## Core Components
This section outlines the primary collections and their responsibilities, focusing on schema design, validations, and indexes.

- User
  - Purpose: Stores user profiles, roles, company affiliations, manager hierarchy, and permissions.
  - Key validations: Email uniqueness and format, password minimum length, role enum, optional managerId self-reference.
  - Indexes: Single-field (email, role, companyId), compound (companyId, role).
  - Population: managerId, companyId; virtual fullName; static findByCompany.

- Expense
  - Purpose: Captures expense records, approval chains, receipts, and metadata.
  - Key validations: Amount min 0, category and description required, date required, currency uppercase.
  - Indexes: Compound (companyId, status, createdAt desc), (userId, status, createdAt desc), (category, status), date.
  - Virtuals: needsApproval, approvalProgress; Methods: initializeApprovalChain, processDecision; Static findByCompanyAndStatus.

- Company
  - Purpose: Holds company-level settings, currency, country, subscription, and default approval flow.
  - Indexes: country, currency.
  - Static: createWithAutoCurrency; Method: getMembers.

- ApprovalFlow
  - Purpose: Defines configurable approval workflows per company with levels, conditions, and triggers.
  - Indexes: compound (companyId, isDefault); Pre-save hook ensures single default per company.
  - Methods: matchesConditions, getApproversForLevel; Statics: findDefaultForCompany, findMatchingFlow.

- Role
  - Purpose: Defines roles per company with permissions and approval levels.
  - Indexes: unique (companyId, name); Static createDefaultRoles.

- ExpenseAnalytics
  - Purpose: Aggregated daily analytics by category, status, department.
  - Indexes: compound (companyId, date desc).

- UserPerformance
  - Purpose: Monthly KPIs for users (submitted, approved, rejected, pending, amounts, approval time, compliance).
  - Indexes: compound (companyId, month desc), (userId, month desc).

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)

## Architecture Overview
The system uses Mongoose ODM with explicit population strategies and virtuals to present denormalized views for efficient reads. Controllers apply role-based filtering and pagination, while services handle cross-collection logic such as approval initialization and currency conversion.

```mermaid
classDiagram
class Company {
+string name
+string currency
+string country
+object settings
+boolean isActive
+object subscription
+createWithAutoCurrency(name, countryCode)
+getMembers()
}
class Role {
+string name
+string description
+string[] permissions
+number approvalLevel
+boolean isSystemRole
+string color
+createDefaultRoles(companyId)
+hasPermission(permission)
}
class User {
+string email
+string password
+string firstName
+string lastName
+string role
+ObjectId companyId
+ObjectId managerId
+number approvalLimit
+string department
+string avatar
+boolean isActive
+string[] permissions
+Date lastLogin
+string resetPasswordToken
+Date resetPasswordExpire
+findByCompany(companyId)
+comparePassword(candidatePassword)
+fullName (virtual)
}
class ApprovalFlow {
+ObjectId companyId
+string name
+string type
+Level[] levels
+string description
+boolean isActive
+boolean isDefault
+object triggers
+matchesConditions(expense)
+getApproversForLevel(level)
+findDefaultForCompany(companyId)
+findMatchingFlow(companyId, expense)
}
class Expense {
+ObjectId userId
+ObjectId companyId
+ObjectId approvalFlowId
+number amount
+number originalAmount
+string currency
+string category
+string subcategory
+string description
+Date date
+Receipt[] receipts
+string status
+ObjectId currentApproverId
+ApprovalChainItem[] approvalChain
+number conversionRate
+Date approvedAt
+object metadata
+Date paidAt
+findByCompanyAndStatus(companyId, status)
+initializeApprovalChain(approvers)
+processDecision(approverId, decision, comments)
+needsApproval (virtual)
+approvalProgress (virtual)
}
class ExpenseAnalytics {
+ObjectId companyId
+Date date
+number totalAmount
+number totalExpenses
+object byCategory
+object byStatus
+object byDepartment
+number averageAmount
+number medianAmount
+aggregateDaily(companyId, startDate, endDate)
+getCategoryBreakdown(companyId, startDate, endDate)
}
class UserPerformance {
+ObjectId companyId
+ObjectId userId
+Date month
+number totalSubmitted
+number totalApproved
+number totalRejected
+number totalPending
+number totalAmount
+number approvedAmount
+number averageApprovalTime
+number complianceScore
+Date[] submissionDates
+CategoryStat[] categories
+getMonthlyPerformance(companyId, userId, month)
+aggregateFromExpenses(companyId, userId, month)
}
User --> Company : "ref"
User --> User : "managerId"
Expense --> User : "ref"
Expense --> Company : "ref"
Expense --> ApprovalFlow : "ref"
ApprovalFlow --> Company : "ref"
ApprovalFlow --> Role : "ref"
ExpenseAnalytics --> Company : "ref"
UserPerformance --> Company : "ref"
UserPerformance --> User : "ref"
```

**Diagram sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)

## Detailed Component Analysis

### Entity-Relationship Model
- One Company hosts many Users, Expenses, Roles, and ApprovalFlows.
- One User belongs to one Company and may have a manager who is also a User in the same Company.
- One Expense belongs to one User and one Company, optionally references an ApprovalFlow, and tracks an approvalChain of Users.
- ApprovalFlow belongs to one Company, defines levels referencing Role or specific User, and conditions/triggers.
- Analytics and performance collections aggregate per Company and per Month/User respectively.

```mermaid
erDiagram
COMPANY ||--o{ USER : "hasMany"
COMPANY ||--o{ EXPENSE : "hasMany"
COMPANY ||--o{ ROLE : "hasMany"
COMPANY ||--o{ APPROVALFLOW : "hasMany"
USER }o--|| USER : "managerId"
USER ||--o{ EXPENSE : "hasMany"
EXPENSE }o--|| USER : "userId"
EXPENSE }o--|| COMPANY : "companyId"
EXPENSE }o--|| APPROVALFLOW : "approvalFlowId"
APPROVALFLOW }o--|| COMPANY : "companyId"
APPROVALFLOW }o--|| ROLE : "levels.approverRoleId"
```

**Diagram sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)

**Section sources**
- [User.js:37-45](file://backend/models/User.js#L37-L45)
- [Expense.js:46-62](file://backend/models/Expense.js#L46-L62)
- [ApprovalFlow.js:46-52](file://backend/models/ApprovalFlow.js#L46-L52)

### Schema Definitions and Field Validations
- User
  - Email: required, unique, lowercase, trimmed, validated regex, indexed; password: required min length; role enum; managerId self-ref; permissions array; timestamps.
- Expense
  - Amount: required, min 0; currency: required, uppercase; category and description: required, trimmed; date: required; status enum; approvalChain items with approverId, level, status, comments, decidedAt; receipts with imageUrl and OCR data; metadata object; timestamps.
- Company
  - Name: required, trimmed; currency: required, uppercase, default USD; country: required, uppercase; settings include defaultApprovalFlow ref, autoApprovalLimit, requireReceipts, fiscalYearStart, taxRate, spendingLimits, autoDetectCurrency; subscription plan enum; isActive; timestamps.
- ApprovalFlow
  - companyId: required; name/type/levels/description required; levels include approverRoleId or specificApproverId, level, percentageRequired, condition (type/operator/value/rules/logic); triggers include amountThreshold, categories, departments; isDefault; isActive; timestamps.
- Role
  - companyId: required; name unique per company; permissions array; approvalLevel; isSystemRole; color; timestamps.
- Analytics and Performance
  - ExpenseAnalytics: daily aggregates by category/status/department; UserPerformance: monthly metrics per user.

**Section sources**
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [Expense.js:4-128](file://backend/models/Expense.js#L4-L128)
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [ApprovalFlow.js:4-83](file://backend/models/ApprovalFlow.js#L4-L83)
- [Role.js:3-37](file://backend/models/Role.js#L3-L37)
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [UserPerformance.js:3-67](file://backend/models/UserPerformance.js#L3-L67)

### Indexes and Query Optimization
- User: email unique; role index; compound (companyId, role); company-based queries optimized.
- Expense: compound (companyId, status, createdAt desc), (userId, status, createdAt desc), (category, status), date; supports filtering by company/status/date/category efficiently.
- Company: (country, currency) index; helpers for auto-currency detection.
- ApprovalFlow: compound (companyId, isDefault) ensures single default per company; pre-save enforces uniqueness.
- Role: unique (companyId, name) prevents duplicates.
- Analytics/Performance: compound (companyId, date desc) and (companyId, month desc), (userId, month desc) optimize aggregations.

**Section sources**
- [User.js:73-74](file://backend/models/User.js#L73-L74)
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [Company.js:77-78](file://backend/models/Company.js#L77-L78)
- [ApprovalFlow.js:85-97](file://backend/models/ApprovalFlow.js#L85-L97)
- [Role.js:39-40](file://backend/models/Role.js#L39-L40)
- [ExpenseAnalytics.js:61-62](file://backend/models/ExpenseAnalytics.js#L61-L62)
- [UserPerformance.js:69-71](file://backend/models/UserPerformance.js#L69-L71)

### Mongoose ODM Implementation, Virtual Properties, and Population Strategies
- Virtuals
  - User.fullName: computed from firstName and lastName.
  - Expense.needsApproval: derived from pending status and pending/waiting in approvalChain.
  - Expense.approvalProgress: percentage of approved items in approvalChain.
- Population
  - Controllers populate related documents for presentation:
    - Users: managerId, companyId.
    - Expenses: userId, currentApproverId, approvalChain.approverId.
    - ApprovalFlows: levels.approverRoleId.
    - Companies: members retrieval via Company.getMembers.
- Hooks
  - User.pre('save'): hash password before persisting.
  - ApprovalFlow.pre('save'): enforce single default per company.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Controller as "expenseController"
participant ExpenseModel as "Expense Model"
participant ApprovalFlowModel as "ApprovalFlow Model"
participant ApprovalService as "approvalEngineService"
Client->>Controller : POST /api/expenses
Controller->>Controller : validate fields
Controller->>Controller : fetch Company and convert currency
Controller->>ExpenseModel : create Expense
ExpenseModel-->>Controller : saved Expense
Controller->>ApprovalService : initializeApprovalChain(expense)
ApprovalService->>ApprovalFlowModel : findMatchingFlow(companyId, expense)
ApprovalFlowModel-->>ApprovalService : matched flow
ApprovalService-->>Controller : {initialized, autoApproved}
Controller-->>Client : {expense, approvalInitialized, autoApproved}
```

**Diagram sources**
- [expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)

**Section sources**
- [User.js:92-100](file://backend/models/User.js#L92-L100)
- [Expense.js:136-149](file://backend/models/Expense.js#L136-L149)
- [userController.js:36-42](file://backend/controllers/userController.js#L36-L42)
- [expenseController.js:160-165](file://backend/controllers/expenseController.js#L160-L165)
- [approvalController.js:101-105](file://backend/controllers/approvalController.js#L101-L105)

### Data Modeling Decisions and Normalization Considerations
- Denormalization for read-heavy operations:
  - Expense stores companyId and userId for fast filtering and reporting.
  - Expense includes metadata and receipts arrays for reduced joins.
  - ApprovalFlow embeds conditions and triggers to avoid extra lookups.
- Referential integrity:
  - ObjectId refs maintain relationships; indexes support efficient joins.
- Virtuals reduce duplication and compute derived data client-side.
- Separate analytics/performance collections store aggregated data for dashboards.

**Section sources**
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [UserPerformance.js:3-67](file://backend/models/UserPerformance.js#L3-L67)

### Query Optimization Patterns
- Filtering by company and status: leverage compound indexes on (companyId, status, createdAt desc) and (userId, status, createdAt desc).
- Category-based filtering: index on category with status.
- Date range queries: index on date for temporal filtering.
- Role-based access: filter by role and populate minimal fields to reduce payload size.
- Aggregation: use ExpenseAnalytics and UserPerformance for precomputed metrics.

**Section sources**
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [ExpenseAnalytics.js:64-82](file://backend/models/ExpenseAnalytics.js#L64-L82)
- [UserPerformance.js:73-88](file://backend/models/UserPerformance.js#L73-L88)

### Seed Data Structure and Defaults
- Constants define enums for roles, statuses, flow types, conditions, currencies, countries, and permissions.
- Default roles created per company via Role.createDefaultRoles with predefined permissions and approval levels.
- Company creation helper sets currency based on country mapping.
- ApprovalFlow enforces a single default per company via pre-save hook.

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Role.js:42-98](file://backend/models/Role.js#L42-L98)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)

### Data Migration Strategies
- Schema evolution:
  - Use Mongoose migrations or scripts to add new fields with defaults and rebuild indexes.
  - For enum updates, provide backward compatibility and deprecation notices.
- Index maintenance:
  - Drop and recreate compound indexes during major schema changes; ensure downtime is minimized.
- Data cleanup:
  - Soft-delete pattern (isActive) allows reversible removal; archive inactive records for long-term retention policies.
- Backward compatibility:
  - Keep old fields during transitions; mark deprecated fields and migrate gradually.

[No sources needed since this section provides general guidance]

## Dependency Analysis
Mongoose connects to MongoDB via a centralized connection function. Express app initializes security middleware, rate limiting, sanitization, and routes. Controllers depend on models and services for business logic.

```mermaid
graph LR
Server["server.js"] --> DB["database.js"]
Server --> Routes["routes/index.js"]
Routes --> Controllers["controllers/*.js"]
Controllers --> Models["models/*.js"]
Models --> Constants["config/constants.js"]
```

**Diagram sources**
- [server.js:11-19](file://backend/server.js#L11-L19)
- [database.js:3-15](file://backend/config/database.js#L3-L15)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [server.js:28-63](file://backend/server.js#L28-L63)
- [database.js:1-18](file://backend/config/database.js#L1-L18)

## Performance Considerations
- Indexes: Ensure appropriate single and compound indexes for frequent filters (status, date, company, user).
- Population: Limit populated fields to those required for the view; avoid deep population chains.
- Pagination: Always paginate large lists; combine with sorting by createdAt desc.
- Aggregation: Prefer precomputed analytics collections for dashboard queries.
- Caching: Cache frequently accessed configuration (e.g., default approval flow) per tenant.
- Storage: Store receipt URLs and keep OCR data minimal; compress images if stored externally.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Connection errors:
  - Verify MONGODB_URI environment variable and network connectivity.
  - Check MongoDB logs for authentication and TLS issues.
- Duplicate key errors:
  - Unique indexes on email and (companyId, name) require deduplication or upsert logic.
- Population failures:
  - Ensure ObjectId references are valid and populated fields exist.
- Validation errors:
  - Confirm enums and required fields align with constants and schema definitions.
- Slow queries:
  - Add missing indexes; rewrite queries to use indexed fields first.

**Section sources**
- [database.js:3-15](file://backend/config/database.js#L3-L15)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [User.js:7-13](file://backend/models/User.js#L7-L13)
- [Role.js:39-40](file://backend/models/Role.js#L39-L40)

## Conclusion
The database design leverages Mongoose’s ODM strengths to balance flexibility and performance. Strong indexing, targeted population, and virtuals enable efficient querying and rich presentations. The ApprovalFlow and Role models provide extensible workflow and permission systems. Robust controllers and services encapsulate business logic, while constants and defaults ensure consistency across tenants. Adopting the recommended migration and security practices will sustain growth and reliability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Security Considerations
- Transport and storage encryption:
  - Enable TLS for MongoDB connections and encrypt sensitive fields at rest if required.
- Secrets management:
  - Store MONGODB_URI and JWT secrets in environment variables; restrict access.
- Access control:
  - Enforce role-based filtering in controllers; validate ownership for updates/deletes.
- Input sanitization:
  - Use express-mongo-sanitize and helmet; validate and sanitize inputs.
- Audit logging:
  - Log sensitive operations (user creation, role changes, approvals) for compliance.

**Section sources**
- [server.js:28-53](file://backend/server.js#L28-L53)
- [userController.js:154-194](file://backend/controllers/userController.js#L154-L194)
- [expenseController.js:300-338](file://backend/controllers/expenseController.js#L300-L338)

### Backup and Recovery Procedures
- Automated backups:
  - Schedule regular snapshots of MongoDB clusters; retain multiple generations.
- Point-in-time recovery:
  - Use oplog-based recovery where supported; test restore procedures quarterly.
- Disaster recovery:
  - Maintain offsite replicas; automate failover testing; document RTO/RPO targets.
- Compliance:
  - Retain audit logs and financial data per regulatory requirements; anonymize PII where possible.

[No sources needed since this section provides general guidance]