# Database Schema Design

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
This document provides comprehensive data model documentation for the MongoDB schema design used in the Reimbursement Management SaaS platform. It focuses on entity relationships, field definitions, data types, validation rules, indexes, and business logic. The primary entities covered are User, Expense, Company, ApprovalFlow, and Role, along with supporting analytics models for ExpenseAnalytics and UserPerformance. The document also outlines data access patterns, query optimization strategies, performance considerations, data lifecycle and retention policies, security measures, and schema evolution practices.

## Project Structure
The backend follows a modular structure with models under the models directory, configuration under config, and runtime initialization in server.js. The models define Mongoose schemas with embedded documents, virtuals, static methods, and pre/post hooks. Constants define enums and validation rules used across models.

```mermaid
graph TB
subgraph "Backend"
Server["server.js"]
DB["database.js"]
Models["models/*"]
Config["config/*"]
end
Server --> DB
Server --> Models
Models --> Config
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [database.js:1-18](file://backend/config/database.js#L1-L18)

**Section sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [database.js:1-18](file://backend/config/database.js#L1-L18)

## Core Components
This section introduces the five core models and their primary responsibilities:
- User: Represents employees, managers, and administrators with role-based permissions and company associations.
- Expense: Captures reimbursement requests with approval chains, receipts, and status tracking.
- Company: Holds organizational settings, currency, subscription plan, and default approval flows.
- ApprovalFlow: Defines configurable approval workflows with levels, conditions, and triggers.
- Role: Manages role definitions, permissions, and approval levels within a company.

Each model defines indexes for efficient querying, validation rules, and business logic for approval processing and analytics.

**Section sources**
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)

## Architecture Overview
The system uses Mongoose ODM to define schemas with embedded documents and references. Users belong to Companies, Expenses belong to Users and Companies, and Expenses reference ApprovalFlows. Roles define permissions and approval levels. Analytics models aggregate data for reporting and performance tracking.

```mermaid
erDiagram
COMPANY {
ObjectId id PK
string name
string currency
string country
object settings
boolean isActive
object subscription
}
ROLE {
ObjectId id PK
ObjectId companyId FK
string name
string description
array permissions
number approvalLevel
boolean isSystemRole
string color
}
USER {
ObjectId id PK
string email
string password
string firstName
string lastName
string role
ObjectId companyId FK
ObjectId managerId FK
number approvalLimit
string department
string avatar
boolean isActive
array permissions
date lastLogin
string resetPasswordToken
date resetPasswordExpire
}
APPROVALFLOW {
ObjectId id PK
ObjectId companyId FK
string name
string type
array levels
string description
boolean isActive
boolean isDefault
object triggers
}
EXPENSE {
ObjectId id PK
ObjectId userId FK
ObjectId companyId FK
ObjectId approvalFlowId FK
number amount
number originalAmount
string currency
string category
string subcategory
string description
date date
array receipts
string status
ObjectId currentApproverId FK
array approvalChain
number conversionRate
date approvedAt
object metadata
date paidAt
}
EXPENSE_ANALYTICS {
ObjectId id PK
ObjectId companyId FK
date date
number totalAmount
number totalExpenses
object byCategory
object byStatus
object byDepartment
number averageAmount
number medianAmount
}
USER_PERFORMANCE {
ObjectId id PK
ObjectId companyId FK
ObjectId userId FK
date month
number totalSubmitted
number totalApproved
number totalRejected
number totalPending
number totalAmount
number approvedAmount
number averageApprovalTime
number complianceScore
array submissionDates
array categories
}
USER ||--o{ EXPENSE : "submits"
USER ||--o{ USER : "managed_by"
USER }o--|| COMPANY : "belongs_to"
USER }o--|| ROLE : "has_role"
EXPENSE }o--|| USER : "submitted_by"
EXPENSE }o--|| COMPANY : "belongs_to"
EXPENSE }o--|| APPROVALFLOW : "uses"
EXPENSE_ANALYTICS }o--|| COMPANY : "aggregated_for"
USER_PERFORMANCE }o--|| USER : "tracked_for"
USER_PERFORMANCE }o--|| COMPANY : "aggregated_for"
```

**Diagram sources**
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [Role.js:3-37](file://backend/models/Role.js#L3-L37)
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [UserPerformance.js:3-67](file://backend/models/UserPerformance.js#L3-L67)

## Detailed Component Analysis

### User Model
The User model encapsulates user identity, authentication, and organizational membership. It includes:
- Identity fields: email (unique, indexed), password (hashed), firstName, lastName, fullName virtual.
- Role and permissions: role enum, permissions array, approvalLimit, department, avatar.
- Organization association: companyId (reference to Company), managerId (self-reference).
- Security and lifecycle: isActive flag, lastLogin, resetPasswordToken/expiry.
- Indexes: individual and compound for company-role queries.

Validation and constraints:
- Email uniqueness and format validation.
- Password minimum length and selective field visibility.
- Role enum enforcement.
- Company and manager references.

Business logic:
- Password hashing via pre-save hook.
- Password comparison method.
- Company-based user lookup helper.

Access patterns:
- Find by company and active status.
- Populate manager and company details when needed.

Security considerations:
- Passwords are hashed and not exposed by default.
- Selective field visibility prevents accidental exposure.

**Section sources**
- [User.js:5-105](file://backend/models/User.js#L5-L105)
- [constants.js:1-5](file://backend/config/constants.js#L1-L5)

### Expense Model
The Expense model captures reimbursement requests with approval workflows:
- Core fields: amount, currency, category, subcategory, description, date.
- Ownership: userId (User), companyId (Company).
- Approval: approvalFlowId (ApprovalFlow), currentApproverId (User), approvalChain (embedded items).
- Receipts: embedded receiptSchema with OCR data.
- Status tracking: status enum, approvedAt, paidAt.
- Metadata: merchant, location, project, tags, IP, userAgent.
- Indexes: compound indexes for company/status/date/time queries.

Approval processing:
- Virtuals for needsApproval and approvalProgress.
- Methods to initialize approval chain and process decisions.
- Decision logic updates status and current approver.

Validation and constraints:
- Amount and currency validations.
- Category and description required fields.
- Status enum enforcement.

Business rules:
- Approval chain progression and termination on rejection.
- Automatic status transitions upon completion.

**Section sources**
- [Expense.js:4-212](file://backend/models/Expense.js#L4-L212)
- [constants.js:7-18](file://backend/config/constants.js#L7-L18)

### Company Model
The Company model holds organizational settings and defaults:
- Basic info: name, currency, country, logo.
- Settings: defaultApprovalFlow (ApprovalFlow), autoApprovalLimit, requireReceipts, fiscalYearStart, taxRate, spendingLimits, autoDetectCurrency.
- Subscription: plan enum, expiry date.
- Indexes: country/currency composite index.

Utility methods:
- Auto-currency detection based on country.
- Member retrieval helper.

**Section sources**
- [Company.js:4-101](file://backend/models/Company.js#L4-L101)
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)

### ApprovalFlow Model
The ApprovalFlow model defines configurable approval workflows:
- Levels: embedded levelSchema with approverRoleId (Role), specificApproverId (User), percentageRequired, condition.
- Conditions: flexible rule engine with operators and logic.
- Triggers: amountThreshold, categories, departments.
- Constraints: only one default flow per company enforced via pre-save hook.

Business logic:
- Matching expenses to flows based on triggers.
- Retrieving approvers for a given level.

**Section sources**
- [ApprovalFlow.js:4-166](file://backend/models/ApprovalFlow.js#L4-L166)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

### Role Model
The Role model manages role definitions and permissions:
- Fields: companyId (Company), name, description, permissions, approvalLevel, isSystemRole, color.
- Unique constraint: role name per company.
- Default roles creation helper for new companies.

Permissions and approval levels:
- Permission checks via hasPermission method.
- Approval levels influence workflow routing.

**Section sources**
- [Role.js:3-108](file://backend/models/Role.js#L3-L108)
- [constants.js:74-89](file://backend/config/constants.js#L74-L89)

### ExpenseAnalytics Model
The ExpenseAnalytics model aggregates daily expense metrics:
- Dimensions: companyId, date.
- Measures: totalAmount, totalExpenses, averageAmount, medianAmount.
- Breakdowns: byCategory, byStatus, byDepartment.
- Indexes: compound for efficient date-range queries.

Aggregation helpers:
- Daily aggregation over date ranges.
- Category breakdown aggregation.

**Section sources**
- [ExpenseAnalytics.js:3-112](file://backend/models/ExpenseAnalytics.js#L3-L112)

### UserPerformance Model
The UserPerformance model tracks individual user metrics:
- Dimensions: companyId, userId, month.
- Metrics: submitted/approved/rejected/pending counts, amounts, averageApprovalTime, complianceScore.
- Derived data: categories breakdown, submission dates.
- Indexes: compound for monthly queries.

Aggregation pipeline:
- Monthly performance calculation from Expense collection.
- Compliance score computation and approval time averaging.

**Section sources**
- [UserPerformance.js:3-167](file://backend/models/UserPerformance.js#L3-L167)

## Dependency Analysis
The models depend on shared constants for enums and validation rules. The server initializes the database connection and mounts routes. Dependencies include Mongoose for ODM, bcrypt for password hashing, and various middleware for security and performance.

```mermaid
graph LR
Server["server.js"] --> DB["database.js"]
Server --> Routes["routes/*"]
DB --> Models["models/*"]
Models --> Constants["config/constants.js"]
Models --> Mongoose["mongoose"]
Models --> Bcrypt["bcryptjs"]
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [database.js:1-18](file://backend/config/database.js#L1-L18)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [package.json:22-39](file://backend/package.json#L22-L39)

**Section sources**
- [package.json:22-39](file://backend/package.json#L22-L39)

## Performance Considerations
Indexing strategy:
- User: compound index on companyId and role; individual indexes on email and role.
- Expense: compound indexes on companyId/status/createdAt, userId/status/createdAt, category/status, and date.
- Company: compound index on country and currency.
- ApprovalFlow: compound index on companyId and isDefault; individual index on companyId.
- Role: unique compound index on companyId and name.
- ExpenseAnalytics: compound index on companyId and date.
- UserPerformance: compound indexes on companyId/month and userId/month.

Query optimization:
- Use compound indexes to support multi-field filters and sorts.
- Leverage virtuals to compute derived values without storing redundant data.
- Aggregate analytics data periodically to reduce real-time computation overhead.

Caching and aggregation:
- Store aggregated analytics in ExpenseAnalytics and UserPerformance collections to accelerate reporting queries.
- Use population judiciously to avoid N+1 queries.

Connection and middleware:
- Database connection established at server startup.
- Security middleware (rate limiting, sanitization, compression) reduces load and protects resources.

**Section sources**
- [User.js:73-74](file://backend/models/User.js#L73-L74)
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [Company.js:77-78](file://backend/models/Company.js#L77-L78)
- [ApprovalFlow.js:85-86](file://backend/models/ApprovalFlow.js#L85-L86)
- [Role.js:39-40](file://backend/models/Role.js#L39-L40)
- [ExpenseAnalytics.js:61-62](file://backend/models/ExpenseAnalytics.js#L61-L62)
- [UserPerformance.js:69-71](file://backend/models/UserPerformance.js#L69-L71)
- [server.js:28-53](file://backend/server.js#L28-L53)

## Troubleshooting Guide
Common issues and resolutions:
- Duplicate role names: Ensure unique role names per company using the unique compound index.
- Multiple default approval flows: Pre-save hook enforces a single default flow per company.
- Password hash errors: Verify bcrypt hashing is applied on save and comparePassword method is used for verification.
- Approval chain inconsistencies: Use the processDecision method to update approvalChain and status consistently.
- Analytics discrepancies: Recalculate UserPerformance metrics using the aggregateFromExpenses static method.

Error handling:
- Validation errors propagate from Mongoose schema validation.
- Business logic errors (e.g., no pending approval found) throw descriptive errors.

**Section sources**
- [Role.js:39-40](file://backend/models/Role.js#L39-L40)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [Expense.js:163-200](file://backend/models/Expense.js#L163-L200)
- [UserPerformance.js:90-162](file://backend/models/UserPerformance.js#L90-L162)

## Conclusion
The MongoDB schema design employs a normalized reference model with embedded documents for receipts and approval chain items. It balances flexibility with performance through strategic indexing, virtual computed fields, and dedicated analytics collections. Business rules are enforced via schema validation, pre/post hooks, and explicit methods. Security is addressed through password hashing, selective field visibility, and robust middleware. The design supports scalable growth with clear separation of concerns across models and analytics.

## Appendices

### Data Validation and Business Rules
- Enums and categories are centralized in constants for consistency.
- Validation rules enforce data integrity at the schema level.
- Business rules for approval flows and expense statuses are implemented in model methods.

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)

### Aggregation Pipelines
- ExpenseAnalytics: daily aggregation and category breakdown aggregations.
- UserPerformance: monthly aggregation from expense data with derived metrics.

**Section sources**
- [ExpenseAnalytics.js:64-107](file://backend/models/ExpenseAnalytics.js#L64-L107)
- [UserPerformance.js:90-162](file://backend/models/UserPerformance.js#L90-L162)

### Data Lifecycle and Retention Policies
- Default isActive flags indicate record lifecycle state.
- Timestamps track creation and updates.
- Consider implementing soft deletes or archival strategies for historical analytics data.

**Section sources**
- [User.js:57-60](file://backend/models/User.js#L57-L60)
- [Company.js:61-64](file://backend/models/Company.js#L61-L64)
- [Expense.js:125-128](file://backend/models/Expense.js#L125-L128)

### Security and Access Control
- Password hashing with bcrypt.
- Selective field visibility for sensitive data.
- Middleware for rate limiting, sanitization, and compression.

**Section sources**
- [User.js:76-90](file://backend/models/User.js#L76-L90)
- [server.js:28-53](file://backend/server.js#L28-L53)

### Schema Evolution Practices
- Add new indexes for emerging query patterns.
- Introduce new fields with defaults and validation.
- Maintain backward compatibility for enums and constants.

**Section sources**
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)