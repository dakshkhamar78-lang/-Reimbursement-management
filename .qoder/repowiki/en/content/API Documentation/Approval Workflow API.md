# Approval Workflow API

<cite>
**Referenced Files in This Document**
- [approvals.js](file://backend/routes/approvals.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [auth.js](file://backend/middleware/auth.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [useApprovalStore.js](file://frontend/src/store/useApprovalStore.js)
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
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
This document provides comprehensive API documentation for the Approval Workflow RESTful endpoints. It covers HTTP methods, URL patterns under /approvals/*, request/response schemas for multi-level approval processing, workflow configuration, and decision handling. It also documents approval chain management, conditional approval rules, manager assignment logic, approval history tracking, integration with the approval engine service, notification systems, audit trail generation, and real-time approval status updates. Error handling for insufficient permissions, workflow misconfigurations, and approval conflicts is included.

## Project Structure
The approval workflow spans backend routes, controllers, services, and models, with frontend integration via a service layer and Zustand store.

```mermaid
graph TB
subgraph "Backend"
R["Routes: approvals.js"]
C["Controller: approvalController.js"]
S["Service: approvalEngineService.js"]
MF["Model: ApprovalFlow.js"]
ME["Model: Expense.js"]
K["Constants: constants.js"]
A["Middleware: auth.js"]
E["Middleware: errorHandler.js"]
end
subgraph "Frontend"
FS["Service: approvalService.js"]
ZS["Store: useApprovalStore.js"]
AB["UI: ApprovalBoard.jsx"]
end
R --> C
C --> S
S --> MF
S --> ME
C --> ME
C --> MF
R --> A
R --> E
FS --> R
ZS --> FS
AB --> ZS
```

**Diagram sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)

## Core Components
- Approval routes: Define endpoints for pending approvals, decisions, history, and workflow management.
- Approval controller: Orchestrates business logic and delegates to the approval engine service and models.
- Approval engine service: Implements approval chain initialization, decision processing, conditional rules, and manager assignment.
- Approval flow model: Defines workflow structure, levels, roles, conditions, and triggers.
- Expense model: Tracks approval chain items, statuses, and computed progress.
- Constants: Enumerations for statuses, flow types, and permissions.
- Middleware: Authentication and authorization enforcement.
- Frontend service/store/UI: Integrate with backend APIs for fetching pending approvals, making decisions, and managing workflows.

**Section sources**
- [approvals.js:20-35](file://backend/routes/approvals.js#L20-L35)
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [approvalEngineService.js:7-305](file://backend/services/approvalEngineService.js#L7-L305)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [constants.js:7-30](file://backend/config/constants.js#L7-L30)
- [auth.js:5-74](file://backend/middleware/auth.js#L5-L74)
- [approvalService.js:3-59](file://frontend/src/services/approvalService.js#L3-L59)
- [useApprovalStore.js:4-174](file://frontend/src/store/useApprovalStore.js#L4-L174)

## Architecture Overview
The approval workflow integrates expense submission with configurable approval flows. When an expense is created, the system initializes an approval chain based on the matching approval flow. Decisions propagate through levels, supporting sequential, parallel, and conditional configurations. The engine evaluates conditions, assigns approvers, and maintains audit trails.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Approvals Route"
participant CTRL as "Approval Controller"
participant SVC as "Approval Engine Service"
participant FLOW as "ApprovalFlow Model"
participant EXP as "Expense Model"
FE->>API : POST /api/approvals/ : expenseId/decide
API->>CTRL : decideOnApproval()
CTRL->>SVC : processDecision(expenseId, approverId, decision, comments)
SVC->>EXP : load expense with populated data
SVC->>FLOW : load flow and levels
SVC->>SVC : evaluate decision and thresholds
SVC->>EXP : update approvalChain and status
SVC-->>CTRL : result {completed, approved, status}
CTRL-->>FE : JSON response
```

**Diagram sources**
- [approvals.js:24-26](file://backend/routes/approvals.js#L24-L26)
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)
- [Expense.js:164-200](file://backend/models/Expense.js#L164-L200)

## Detailed Component Analysis

### API Endpoints

#### Retrieve Pending Approvals
- Method: GET
- URL: /api/approvals/pending
- Auth: Manager/Admin
- Response: approvals array with count

**Section sources**
- [approvals.js:24](file://backend/routes/approvals.js#L24)
- [approvalController.js:9-23](file://backend/controllers/approvalController.js#L9-L23)
- [approvalEngineService.js:188-198](file://backend/services/approvalEngineService.js#L188-L198)

#### Approve or Reject Expense
- Method: POST
- URL: /api/approvals/:expenseId/decide
- Auth: Approver
- Request Body:
  - decision: "approved" | "rejected"
  - comments: optional string
- Response: decision result with completion status and new status

**Section sources**
- [approvals.js:25](file://backend/routes/approvals.js#L25)
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)

#### Get Approval History
- Method: GET
- URL: /api/approvals/:expenseId/history
- Auth: Private
- Response: expenseId, status, approvalChain, progress

**Section sources**
- [approvals.js:26](file://backend/routes/approvals.js#L26)
- [approvalController.js:59-70](file://backend/controllers/approvalController.js#L59-L70)
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)

#### Create Approval Flow
- Method: POST
- URL: /api/approvals/flows
- Auth: Admin
- Request Body:
  - name: string
  - type: "sequential" | "parallel" | "conditional"
  - levels: array of level configs
  - description: optional string
  - triggers: optional object with amountThreshold, categories, departments
  - isDefault: optional boolean
- Response: created flow

**Section sources**
- [approvals.js:29](file://backend/routes/approvals.js#L29)
- [approvalController.js:75-96](file://backend/controllers/approvalController.js#L75-L96)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)

#### Get Approval Flows
- Method: GET
- URL: /api/approvals/flows
- Auth: Admin/Manager
- Response: array of flows with level roles populated

**Section sources**
- [approvals.js:30](file://backend/routes/approvals.js#L30)
- [approvalController.js:101-114](file://backend/controllers/approvalController.js#L101-L114)
- [ApprovalFlow.js:10-14](file://backend/models/ApprovalFlow.js#L10-L14)

#### Get Single Approval Flow
- Method: GET
- URL: /api/approvals/flows/:id
- Auth: Private
- Response: flow object with level roles populated

**Section sources**
- [approvals.js:31](file://backend/routes/approvals.js#L31)
- [approvalController.js:119-135](file://backend/controllers/approvalController.js#L119-L135)
- [ApprovalFlow.js:120-140](file://backend/models/ApprovalFlow.js#L120-L140)

#### Update Approval Flow
- Method: PUT
- URL: /api/approvals/flows/:id
- Auth: Admin
- Response: updated flow

**Section sources**
- [approvals.js:32](file://backend/routes/approvals.js#L32)
- [approvalController.js:140-161](file://backend/controllers/approvalController.js#L140-L161)
- [ApprovalFlow.js:142-145](file://backend/models/ApprovalFlow.js#L142-L145)

#### Delete Approval Flow
- Method: DELETE
- URL: /api/approvals/flows/:id
- Auth: Admin
- Response: success message (cannot delete default flow)

**Section sources**
- [approvals.js:33](file://backend/routes/approvals.js#L33)
- [approvalController.js:166-188](file://backend/controllers/approvalController.js#L166-L188)

#### Set Default Flow
- Method: POST
- URL: /api/approvals/flows/:id/set-default
- Auth: Admin
- Response: updated flow and message

**Section sources**
- [approvals.js:34](file://backend/routes/approvals.js#L34)
- [approvalController.js:193-215](file://backend/controllers/approvalController.js#L193-L215)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)

### Request/Response Schemas

#### Decision Request
- decision: required string ("approved" | "rejected")
- comments: optional string

**Section sources**
- [approvals.js:9-12](file://backend/routes/approvals.js#L9-L12)
- [approvalController.js:30-38](file://backend/controllers/approvalController.js#L30-L38)

#### Create Flow Request
- name: required string
- type: required enum ("sequential" | "parallel" | "conditional")
- levels: required array (minimum 1)
- description: optional string
- triggers: optional object
  - amountThreshold: number
  - categories: array of strings
  - departments: array of strings
- isDefault: optional boolean

**Section sources**
- [approvals.js:14-18](file://backend/routes/approvals.js#L14-L18)
- [approvalController.js:77-87](file://backend/controllers/approvalController.js#L77-L87)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)

#### Flow Level Schema
- level: number (min: 1)
- approverRoleId: ObjectId (required)
- specificApproverId: optional ObjectId
- percentageRequired: optional number (0-100)
- condition: optional object
  - type: enum ("amount" | "category" | "hybrid")
  - operator: string operator
  - value: mixed value
  - rules: array of rule objects (field, operator, value)
  - logic: "AND" | "OR"

**Section sources**
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)

#### Approval Chain Item Schema
- approverId: ObjectId (required)
- level: number (required)
- status: enum ("pending" | "approved" | "rejected") default "pending"
- comments: optional string
- decidedAt: optional date

**Section sources**
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)

#### Approval History Response
- expenseId: string
- status: enum ("pending" | "approved" | "rejected" | "needs_revision")
- approvalChain: array of chain items
- progress: number (percentage)

**Section sources**
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)
- [Expense.js:142-149](file://backend/models/Expense.js#L142-L149)

### Approval Chain Management
- Initialization: Builds approval chain from flow levels, assigning approvers by role or specific user.
- Decision Processing: Validates approver authorization, records decision, handles rejections, checks percentage thresholds for parallel approvals, and advances to next level or finalizes.
- Progress Tracking: Computes approval progress as a percentage based on completed approvals.

```mermaid
flowchart TD
Start(["Decision Received"]) --> Load["Load Expense and Flow"]
Load --> Validate{"Authorized Approver?"}
Validate --> |No| Conflict["Return Conflict/Error"]
Validate --> |Yes| Record["Record Decision"]
Record --> Rejected{"Rejected?"}
Rejected --> |Yes| RejectPath["Set Status to Rejected<br/>Save Expense"]
Rejected --> |No| Threshold{"Parallel Threshold?"}
Threshold --> |Yes| CheckPct["Check Percentage Required"]
CheckPct --> Below{"Below Threshold?"}
Below --> |Yes| WaitMore["Return Waiting for More Approvals"]
Below --> |No| NextLevel["Activate Next Level Approvers"]
Threshold --> |No| NextLevel
NextLevel --> Finalize{"Any Next Approvers?"}
Finalize --> |Yes| Advance["Set Current Approver<br/>Save Expense"]
Finalize --> |No| Approve["Set Status to Approved<br/>Clear Current Approver<br/>Save Expense"]
RejectPath --> Done(["Done"])
WaitMore --> Done
Advance --> Done
Approve --> Done
```

**Diagram sources**
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)
- [Expense.js:164-200](file://backend/models/Expense.js#L164-L200)

**Section sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)

### Conditional Approval Rules
- Amount Conditions: gt, gte, lt, lte, eq operators against expense amount.
- Category Conditions: eq, in, ne operators against expense category.
- Hybrid Conditions: Combine multiple conditions with AND/OR logic.

```mermaid
flowchart TD
EvalStart["Evaluate Condition"] --> HasCond{"Has Condition?"}
HasCond --> |No| TrueRes["Return True"]
HasCond --> |Yes| Type{"Condition Type"}
Type --> |amount| AmountEval["Evaluate Amount Operator"]
Type --> |category| CatEval["Evaluate Category Operator"]
Type --> |hybrid| HybridEval["Evaluate Rules with Logic"]
AmountEval --> Result["Return Boolean"]
CatEval --> Result
HybridEval --> Result
```

**Diagram sources**
- [approvalEngineService.js:248-301](file://backend/services/approvalEngineService.js#L248-L301)
- [ApprovalFlow.js:24-43](file://backend/models/ApprovalFlow.js#L24-L43)

**Section sources**
- [approvalEngineService.js:248-301](file://backend/services/approvalEngineService.js#L248-L301)
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)

### Manager Assignment Logic
- Specific Approver: If configured, use the designated user ID.
- Role-Based: Find active users with the required role in the company.
- Auto-Assignment: Limits to one approver per level for simplicity.

**Section sources**
- [ApprovalFlow.js:120-140](file://backend/models/ApprovalFlow.js#L120-L140)
- [approvalEngineService.js:226-245](file://backend/services/approvalEngineService.js#L226-L245)

### Approval History Tracking
- Populated Chain: Each chain item includes approver details and decision metadata.
- Progress Calculation: Virtual property computes completion percentage.

**Section sources**
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)
- [Expense.js:142-149](file://backend/models/Expense.js#L142-L149)

### Real-Time Status Updates
- Frontend Store: Optimistically removes approved/rejected expenses from pending list after successful decision.
- UI Components: ApprovalBoard displays pending approvals and allows actions.

**Section sources**
- [useApprovalStore.js:50-69](file://frontend/src/store/useApprovalStore.js#L50-L69)
- [ApprovalBoard.jsx:23-49](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L23-L49)

### Examples

#### Create Approval Workflow
- Endpoint: POST /api/approvals/flows
- Request: { name, type, levels[], description?, triggers?, isDefault? }
- Response: { success: true, data: { flow } }

**Section sources**
- [approvals.js:29](file://backend/routes/approvals.js#L29)
- [approvalController.js:75-96](file://backend/controllers/approvalController.js#L75-L96)

#### Submit Expense for Approval
- Endpoint: POST /api/expenses
- Backend automatically initializes approval chain via approval engine service.
- Response includes approvalInitialized and autoApproved flags.

**Section sources**
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)

#### Approve/Reject Request with Comments
- Endpoint: POST /api/approvals/:expenseId/decide
- Request: { decision: "approved"|"rejected", comments? }
- Response: { success: true, data: result }

**Section sources**
- [approvals.js:25](file://backend/routes/approvals.js#L25)
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)

#### Retrieve Pending Approvals
- Endpoint: GET /api/approvals/pending
- Response: { success: true, data: { approvals[], count } }

**Section sources**
- [approvals.js:24](file://backend/routes/approvals.js#L24)
- [approvalController.js:9-23](file://backend/controllers/approvalController.js#L9-L23)

## Dependency Analysis
The approval workflow depends on:
- Routes depend on controllers and middleware.
- Controllers depend on the approval engine service and models.
- Approval engine service depends on models and constants.
- Frontend service/store depend on backend routes.

```mermaid
graph LR
R["approvals.js"] --> C["approvalController.js"]
C --> S["approvalEngineService.js"]
S --> MF["ApprovalFlow.js"]
S --> ME["Expense.js"]
C --> ME
C --> MF
R --> A["auth.js"]
R --> E["errorHandler.js"]
FS["approvalService.js"] --> R
ZS["useApprovalStore.js"] --> FS
AB["ApprovalBoard.jsx"] --> ZS
```

**Diagram sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)

## Performance Considerations
- Indexes: Expense and ApprovalFlow collections use strategic indexes for efficient queries on company, status, and timestamps.
- Population: Controllers and services populate related documents; avoid unnecessary population for read-heavy endpoints.
- Parallel Thresholds: Percentage thresholds reduce redundant notifications while ensuring consensus.
- Auto-Assignment Limit: Limits approver selection to one per level to prevent excessive parallel notifications.

**Section sources**
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [ApprovalFlow.js:85-86](file://backend/models/ApprovalFlow.js#L85-L86)
- [approvalEngineService.js:226-245](file://backend/services/approvalEngineService.js#L226-L245)

## Troubleshooting Guide
Common errors and resolutions:
- Unauthorized Access: Ensure proper roles (admin, manager) and valid JWT tokens.
- Resource Not Found: Validate ObjectId formats and existence of flows/expenses.
- Validation Errors: Confirm request bodies match schemas (decision values, flow types, levels).
- Duplicate Fields: Correct duplicate keys before retrying.
- Token Issues: Refresh or reissue tokens if invalid or expired.
- Insufficient Permissions: Verify user permissions for admin-only operations.
- Workflow Misconfigurations: Check flow type, levels, and triggers; ensure only one default flow per company.
- Approval Conflicts: Approver must be the current pending approver for the expense.

**Section sources**
- [auth.js:5-74](file://backend/middleware/auth.js#L5-L74)
- [errorHandler.js:9-43](file://backend/middleware/errorHandler.js#L9-L43)
- [approvalController.js:170-187](file://backend/controllers/approvalController.js#L170-L187)
- [approvalEngineService.js:86-94](file://backend/services/approvalEngineService.js#L86-L94)

## Conclusion
The Approval Workflow API provides a robust foundation for multi-level, configurable approval processing. It supports sequential, parallel, and conditional flows, integrates with expense submission, tracks history, and offers real-time status updates. Proper use of roles, validations, and workflow configurations ensures secure and efficient operations.

## Appendices

### Data Models Overview

```mermaid
erDiagram
APPROVAL_FLOW {
ObjectId companyId
string name
string type
array levels
string description
boolean isActive
boolean isDefault
object triggers
date createdAt
date updatedAt
}
LEVEL {
number level
ObjectId approverRoleId
ObjectId specificApproverId
number percentageRequired
object condition
}
EXPENSE {
ObjectId userId
ObjectId companyId
ObjectId approvalFlowId
number amount
number originalAmount
string currency
string category
string subcategory
string description
date date
array receipts
string status
ObjectId currentApproverId
array approvalChain
number conversionRate
date approvedAt
object metadata
date paidAt
date createdAt
date updatedAt
}
APPROVAL_FLOW ||--o{ LEVEL : "has"
EXPENSE }o--|| APPROVAL_FLOW : "uses"
```

**Diagram sources**
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)

### Frontend Integration Notes
- Service Layer: approvalService.js maps to backend routes.
- State Management: useApprovalStore.js manages pending approvals, history, flows, and loading/error states.
- UI Components: ApprovalBoard.jsx renders pending approvals and decision modals.

**Section sources**
- [approvalService.js:3-59](file://frontend/src/services/approvalService.js#L3-L59)
- [useApprovalStore.js:4-174](file://frontend/src/store/useApprovalStore.js#L4-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)