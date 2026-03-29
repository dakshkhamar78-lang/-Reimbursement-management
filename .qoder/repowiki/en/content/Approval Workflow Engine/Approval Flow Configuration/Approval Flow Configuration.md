# Approval Flow Configuration

<cite>
**Referenced Files in This Document**
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvals.js](file://backend/routes/approvals.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [useApprovalStore.js](file://frontend/src/store/useApprovalStore.js)
- [README.md](file://README.md)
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
This document explains how to configure approval flows in the reimbursement management system. It covers workflow definition, approval levels setup, flow templates, and the ApprovalFlow model schema. You will learn how to set up sequential and parallel approval modes, assign approvers by role or specific user, configure conditional trigger rules, and design efficient workflows that balance oversight with speed.

## Project Structure
The approval flow system spans backend models, services, controllers, and routes, plus frontend integration for managing and reviewing flows.

```mermaid
graph TB
subgraph "Backend"
A["ApprovalFlow Model<br/>(ApprovalFlow.js)"]
B["Approval Engine Service<br/>(approvalEngineService.js)"]
C["Approval Controller<br/>(approvalController.js)"]
D["Approval Routes<br/>(approvals.js)"]
E["Expense Model<br/>(Expense.js)"]
F["Constants<br/>(constants.js)"]
end
subgraph "Frontend"
G["ApprovalBoard Page<br/>(ApprovalBoard.jsx)"]
H["Approval Service<br/>(approvalService.js)"]
I["Approval Store<br/>(useApprovalStore.js)"]
end
D --> C
C --> A
C --> E
B --> A
B --> E
A --> F
E --> F
G --> H
H --> I
```

**Diagram sources**
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)

**Section sources**
- [README.md:169-192](file://README.md#L169-L192)

## Core Components
- ApprovalFlow model: Defines the schema for approval workflows, including levels, triggers, and default flow settings.
- ApprovalEngineService: Implements the approval logic, including initialization of approval chains, decision processing, and conditional evaluation.
- ApprovalController: Exposes REST endpoints for CRUD operations on approval flows and decision actions.
- Expense model: Stores the approval chain and current approver for each expense record.
- Frontend integration: Provides UI for reviewing pending approvals and managing flows.

Key capabilities:
- Workflow definition with levels and approver assignments
- Sequential and parallel approval modes
- Conditional trigger rules based on amount, category, or hybrid logic
- Default flow selection and inheritance behavior
- Percentage thresholds for parallel approvals

**Section sources**
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [approvalEngineService.js:7-73](file://backend/services/approvalEngineService.js#L7-L73)
- [approvalController.js:72-96](file://backend/controllers/approvalController.js#L72-L96)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)

## Architecture Overview
The approval flow configuration follows a layered architecture:
- Routes define the API surface for approvals and flows
- Controllers orchestrate requests and delegate to services
- Services encapsulate business logic for flow matching, chain initialization, and decision processing
- Models persist approval flows and expense records with approval chains

```mermaid
sequenceDiagram
participant Client as "Client"
participant Routes as "Approvals Routes"
participant Controller as "Approval Controller"
participant Service as "Approval Engine Service"
participant Flow as "ApprovalFlow Model"
participant Expense as "Expense Model"
Client->>Routes : "POST /api/approvals/flows"
Routes->>Controller : "createApprovalFlow()"
Controller->>Flow : "create({companyId, name, type, levels, triggers, isDefault})"
Flow-->>Controller : "ApprovalFlow document"
Controller-->>Client : "201 Created"
Client->>Routes : "POST /api/expenses"
Routes->>Controller : "createExpense()"
Controller->>Service : "initializeApprovalChain(expense, flow?)"
Service->>Flow : "findMatchingFlow(companyId, expense)"
Flow-->>Service : "Matching ApprovalFlow or default"
Service->>Expense : "build approvalChain from flow levels"
Expense-->>Service : "Saved expense with approvalChain"
Service-->>Controller : "{initialized : true, flow, approvers}"
Controller-->>Client : "Expense created with pending approvals"
```

**Diagram sources**
- [approvals.js:28-34](file://backend/routes/approvals.js#L28-L34)
- [approvalController.js:72-96](file://backend/controllers/approvalController.js#L72-L96)
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [Expense.js:151-161](file://backend/models/Expense.js#L151-L161)

## Detailed Component Analysis

### ApprovalFlow Model Schema
The ApprovalFlow model defines the structure for configurable approval workflows.

```mermaid
erDiagram
APPROVALFLOW {
ObjectId companyId
string name
string type
string description
boolean isActive
boolean isDefault
number triggers_amountThreshold
string[] triggers_categories
string[] triggers_departments
}
LEVEL {
number level
ObjectId approverRoleId
ObjectId specificApproverId
number percentageRequired
}
APPROVALFLOW ||--o{ LEVEL : "has many"
```

Key schema elements:
- companyId: Links the flow to a company; indexed for fast lookups
- name: Human-readable flow name
- type: Enumerated type (sequential, parallel, conditional)
- levels: Array of level configurations
- description: Optional description
- isActive: Enables/disables a flow
- isDefault: Marks a default flow per company
- triggers: Conditions that match expenses to a flow

Level configuration:
- level: Positive integer indicating approval order
- approverRoleId: Role required for this level
- specificApproverId: Optional specific user for this level
- percentageRequired: Percentage threshold for parallel approvals
- condition: Nested condition object for advanced matching

Trigger rules:
- amountThreshold: Minimum amount to activate the flow
- categories: List of expense categories to include
- departments: List of departments to include

Default flow behavior:
- Only one default flow per company is allowed
- Pre-save hook ensures mutual exclusivity

**Diagram sources**
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [ApprovalFlow.js:85-97](file://backend/models/ApprovalFlow.js#L85-L97)

**Section sources**
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [ApprovalFlow.js:85-97](file://backend/models/ApprovalFlow.js#L85-L97)

### Approval Levels Setup
Levels define the approval chain. Each level can:
- Assign approvers by role (all active users with that role)
- Assign a specific approver
- Require a percentage threshold for parallel approvals

```mermaid
flowchart TD
Start(["Level Definition"]) --> CheckSpecific["Specific Approver?<br/>Yes -> Use Specific"]
CheckSpecific --> |No| CheckRole["Role-based Assignment"]
CheckRole --> AssignRole["Find Active Users by Role"]
AssignRole --> AddToChain["Add Users to Level Chain"]
CheckSpecific --> |Yes| AssignSpecific["Use Specific User"]
AssignSpecific --> AddToChain
AddToChain --> NextLevel{"More Levels?"}
NextLevel --> |Yes| Start
NextLevel --> |No| End(["Approval Chain Built"])
```

**Diagram sources**
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)
- [approvalEngineService.js:29-53](file://backend/services/approvalEngineService.js#L29-L53)

**Section sources**
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)
- [approvalEngineService.js:29-53](file://backend/services/approvalEngineService.js#L29-L53)

### Sequential vs Parallel Approval Modes
- Sequential: Levels are processed one after another. The next level activates only after the current level completes.
- Parallel: Multiple approvers can review the same level. A percentage threshold determines when the level is considered complete.

```mermaid
flowchart TD
A["Sequential Mode"] --> B["Next Level Activates After Current Level Completion"]
C["Parallel Mode"] --> D["Multiple Approvers at Same Level"]
D --> E{"Percentage Threshold Met?"}
E --> |No| F["Wait for More Approvals"]
E --> |Yes| G["Activate Next Level"]
```

**Diagram sources**
- [approvalEngineService.js:113-133](file://backend/services/approvalEngineService.js#L113-L133)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)

**Section sources**
- [approvalEngineService.js:113-133](file://backend/services/approvalEngineService.js#L113-L133)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)

### Role-Based Approver Assignment
Approvers can be assigned either:
- By role: All active users with the specified role at the company level
- By specific user: A designated user ID for that level

```mermaid
sequenceDiagram
participant Flow as "ApprovalFlow"
participant Service as "ApprovalEngineService"
participant User as "User Model"
Flow->>Service : "getApproversForLevel(level)"
alt "Specific Approver"
Service->>User : "findById(specificApproverId)"
User-->>Service : "User"
else "Role-based"
Service->>User : "find({companyId, roleId, isActive})"
User-->>Service : "Users[]"
end
Service-->>Flow : "Approvers[]"
```

**Diagram sources**
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)
- [approvalEngineService.js:226-245](file://backend/services/approvalEngineService.js#L226-L245)

**Section sources**
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)
- [approvalEngineService.js:226-245](file://backend/services/approvalEngineService.js#L226-L245)

### Conditional Trigger Rules
Triggers determine which flow applies to an expense:
- amountThreshold: Expense must meet or exceed the threshold
- categories: Expense category must match one of the configured categories
- departments: Expense department must match one of the configured departments

```mermaid
flowchart TD
Start(["Expense Submission"]) --> CheckTriggers["Check Triggers"]
CheckTriggers --> Amount{"Amount >= Threshold?"}
Amount --> |No| NoMatch["No Match"]
Amount --> |Yes| Category{"Category in List?"}
Category --> |No| NoMatch
Category --> |Yes| Match["Match Found"]
NoMatch --> Default["Fallback to Default Flow"]
```

**Diagram sources**
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)

**Section sources**
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)

### Practical Examples

#### Example 1: Expense Categories
- Travel expenses over $1000 require two managers in series
- Meals & entertainment over $500 require one manager
- Office supplies under $200 auto-approved

Implementation steps:
- Create separate flows for each category with appropriate thresholds
- Configure levels with role-based approvers
- Set default flow for general auto-approval below thresholds

#### Example 2: Multi-Level Approval Chains
- First level: Department head (role)
- Second level: Regional manager (role)
- Third level: VP Finance (specific user)

Configure levels with ascending level numbers and role/specific approver assignments.

#### Example 3: Approval Thresholds
- Set percentageRequired to 50% for parallel HR approvals
- Require 100% for finance approvals

**Section sources**
- [approvalController.js:72-96](file://backend/controllers/approvalController.js#L72-L96)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

### Flow Templates and Inheritance
- Template creation: Define reusable flow configurations with standardized levels and triggers
- Inheritance: When no matching flow is found, the system falls back to the default flow for the company

Best practices:
- Keep templates generic and parameterize thresholds
- Use default flows for broad categories
- Test trigger logic with representative expense data

**Section sources**
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [approvalEngineService.js:9-23](file://backend/services/approvalEngineService.js#L9-L23)

### Frontend Integration for Approvals
The frontend provides:
- Approval board to review pending expenses
- Decision modal for approving or rejecting
- Store and service integration for API calls

```mermaid
sequenceDiagram
participant UI as "ApprovalBoard"
participant Store as "useApprovalStore"
participant Service as "approvalService"
participant API as "Backend API"
UI->>Store : "fetchPendingApprovals()"
Store->>Service : "getPendingApprovals()"
Service->>API : "GET /api/approvals/pending"
API-->>Service : "Pending approvals"
Service-->>Store : "Response"
Store-->>UI : "Set pendingApprovals"
UI->>Store : "makeDecision(expenseId, {decision, comments})"
Store->>Service : "makeDecision()"
Service->>API : "POST /api/approvals/{expenseId}/decide"
API-->>Service : "Decision result"
Service-->>Store : "Response"
Store-->>UI : "Optimistically remove from pending list"
```

**Diagram sources**
- [ApprovalBoard.jsx:19-54](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L19-L54)
- [useApprovalStore.js:14-30](file://frontend/src/store/useApprovalStore.js#L14-L30)
- [approvalService.js:7-23](file://frontend/src/services/approvalService.js#L7-L23)

**Section sources**
- [ApprovalBoard.jsx:19-54](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L19-L54)
- [useApprovalStore.js:14-30](file://frontend/src/store/useApprovalStore.js#L14-L30)
- [approvalService.js:7-23](file://frontend/src/services/approvalService.js#L7-L23)

## Dependency Analysis
The approval system has clear separation of concerns:
- Routes depend on controllers
- Controllers depend on services and models
- Services depend on models and constants
- Frontend depends on services and stores

```mermaid
graph LR
Routes["approvals.js"] --> Controller["approvalController.js"]
Controller --> Service["approvalEngineService.js"]
Controller --> FlowModel["ApprovalFlow.js"]
Controller --> ExpenseModel["Expense.js"]
Service --> FlowModel
Service --> ExpenseModel
FlowModel --> Constants["constants.js"]
ExpenseModel --> Constants
UI["ApprovalBoard.jsx"] --> Store["useApprovalStore.js"]
Store --> Service
```

**Diagram sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-5](file://backend/controllers/approvalController.js#L1-L5)
- [approvalEngineService.js:1-6](file://backend/services/approvalEngineService.js#L1-L6)
- [ApprovalFlow.js:1-3](file://backend/models/ApprovalFlow.js#L1-L3)
- [Expense.js:1-3](file://backend/models/Expense.js#L1-L3)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalBoard.jsx:1-6](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L6)
- [useApprovalStore.js:1-3](file://frontend/src/store/useApprovalStore.js#L1-L3)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-5](file://backend/controllers/approvalController.js#L1-L5)
- [approvalEngineService.js:1-6](file://backend/services/approvalEngineService.js#L1-L6)
- [ApprovalFlow.js:1-3](file://backend/models/ApprovalFlow.js#L1-L3)
- [Expense.js:1-3](file://backend/models/Expense.js#L1-L3)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalBoard.jsx:1-6](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L6)
- [useApprovalStore.js:1-3](file://frontend/src/store/useApprovalStore.js#L1-L3)

## Performance Considerations
- Indexes: ApprovalFlow and Expense collections use indexes to optimize lookups by company, status, and timestamps.
- Lazy population: Controllers populate role and user references only when needed.
- Minimal projections: Services and controllers limit returned fields to reduce payload sizes.
- Percentage threshold checks: Parallel approvals compute percentages efficiently by filtering the approval chain by level.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Default flow conflicts: Only one default flow per company is allowed; the pre-save hook enforces this.
- Deleting default flow: Attempting to delete the default flow is blocked by the controller.
- Unauthorized decisions: The engine verifies the current approver and pending status before processing decisions.
- Matching flows: If no flow matches triggers, the system falls back to the default flow.

**Section sources**
- [ApprovalFlow.js:85-97](file://backend/models/ApprovalFlow.js#L85-L97)
- [approvalController.js:166-188](file://backend/controllers/approvalController.js#L166-L188)
- [approvalEngineService.js:76-94](file://backend/services/approvalEngineService.js#L76-L94)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)

## Conclusion
The approval flow system provides a flexible, role-driven mechanism for multi-level approvals with conditional triggers and parallel processing. By leveraging templates, default flows, and structured levels, organizations can design efficient workflows that adapt to different expense categories and thresholds while maintaining strong governance.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoints for Approval Flows
- POST /api/approvals/flows: Create a new approval flow
- GET /api/approvals/flows: List all flows for the company
- GET /api/approvals/flows/:id: Get a specific flow
- PUT /api/approvals/flows/:id: Update a flow
- DELETE /api/approvals/flows/:id: Delete a flow (default flow protected)
- POST /api/approvals/flows/:id/set-default: Set a flow as default

**Section sources**
- [approvals.js:28-34](file://backend/routes/approvals.js#L28-L34)
- [approvalController.js:72-96](file://backend/controllers/approvalController.js#L72-L96)
- [approvalController.js:98-135](file://backend/controllers/approvalController.js#L98-L135)
- [approvalController.js:137-188](file://backend/controllers/approvalController.js#L137-L188)
- [approvalController.js:190-215](file://backend/controllers/approvalController.js#L190-L215)

### Best Practices for Approval Workflows
- Keep default flows simple and auto-approve small amounts
- Use category and amount thresholds to route expenses appropriately
- Prefer role-based approvers for scalability; reserve specific approvers for exceptions
- Set parallel approval percentages conservatively (e.g., 50–100%)
- Document flow templates and trigger logic for auditors and administrators

[No sources needed since this section provides general guidance]