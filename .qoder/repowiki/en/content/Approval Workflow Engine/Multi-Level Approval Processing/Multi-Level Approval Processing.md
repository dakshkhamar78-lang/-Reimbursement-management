# Multi-Level Approval Processing

<cite>
**Referenced Files in This Document**
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [User.js](file://backend/models/User.js)
- [Role.js](file://backend/models/Role.js)
- [approvals.js](file://backend/routes/approvals.js)
- [constants.js](file://backend/config/constants.js)
- [auth.js](file://backend/middleware/auth.js)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [useApprovalStore.js](file://frontend/src/store/useApprovalStore.js)
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [PendingApprovals.jsx](file://frontend/src/pages/Approvals/PendingApprovals.jsx)
- [useApprovals.js](file://frontend/src/hooks/useApprovals.js)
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
This document explains the multi-level approval processing system, covering sequential and parallel approval chains, dynamic approver assignment, and conditional flows. It documents the approval decision workflow, including retrieving pending approvals, processing decisions, propagating statuses, and coordinating parallel approvals. It also addresses conditional flows, delegation via specific approvers, and optimization strategies for approval chains.

## Project Structure
The approval system spans backend controllers, services, models, and frontend components:
- Backend routes define endpoints for approvals and flows.
- Controllers orchestrate requests and delegate to the approval engine service.
- The approval engine service encapsulates approval logic, including chain initialization, decision processing, and parallel thresholds.
- Models define approval flows, expenses, users, and roles.
- Frontend services and stores manage UI state and API interactions for approvals.

```mermaid
graph TB
subgraph "Frontend"
FE_ApprovalService["approvalService.js"]
FE_UseApprovalStore["useApprovalStore.js"]
FE_ApprovalBoard["ApprovalBoard.jsx"]
FE_PendingPage["PendingApprovals.jsx"]
FE_Hook["useApprovals.js"]
end
subgraph "Backend"
BE_Routes["routes/approvals.js"]
BE_Controller["controllers/approvalController.js"]
BE_Service["services/approvalEngineService.js"]
BE_FlowModel["models/ApprovalFlow.js"]
BE_ExpenseModel["models/Expense.js"]
BE_UserModel["models/User.js"]
BE_RoleModel["models/Role.js"]
BE_Constants["config/constants.js"]
BE_Auth["middleware/auth.js"]
end
FE_ApprovalService --> FE_UseApprovalStore
FE_ApprovalBoard --> FE_Hook
FE_Hook --> FE_UseApprovalStore
FE_UseApprovalStore --> FE_ApprovalService
FE_ApprovalService --> BE_Routes
BE_Routes --> BE_Controller
BE_Controller --> BE_Service
BE_Service --> BE_FlowModel
BE_Service --> BE_ExpenseModel
BE_Service --> BE_UserModel
BE_Service --> BE_RoleModel
BE_Controller --> BE_Constants
BE_Routes --> BE_Auth
```

**Diagram sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [PendingApprovals.jsx:1-20](file://frontend/src/pages/Approvals/PendingApprovals.jsx#L1-L20)
- [useApprovals.js:1-56](file://frontend/src/hooks/useApprovals.js#L1-L56)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [PendingApprovals.jsx:1-20](file://frontend/src/pages/Approvals/PendingApprovals.jsx#L1-L20)
- [useApprovals.js:1-56](file://frontend/src/hooks/useApprovals.js#L1-L56)

## Core Components
- Approval Engine Service: Central logic for initializing approval chains, evaluating parallel thresholds, processing decisions, and computing progress.
- Approval Flow Model: Defines flow levels, approver roles, optional specific approvers, parallel thresholds, and conditional triggers.
- Expense Model: Stores approval chain items, current approver, and status transitions.
- User and Role Models: Provide approver identity and permissions.
- Controllers and Routes: Expose endpoints for pending approvals, decisions, history, and flow management.
- Frontend Services and Store: Fetch pending approvals, submit decisions, and manage UI state.

Key responsibilities:
- Sequential approvals: Chain moves to the next level only after the current level completes.
- Parallel approvals: Threshold percentage determines when a level is considered approved.
- Conditional flows: Matching based on amount/category triggers and hybrid conditions.
- Dynamic approver assignment: Role-based assignment or specific approver override.

**Section sources**
- [approvalEngineService.js:7-73](file://backend/services/approvalEngineService.js#L7-L73)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [approvalController.js:6-70](file://backend/controllers/approvalController.js#L6-L70)
- [approvals.js:20-34](file://backend/routes/approvals.js#L20-L34)

## Architecture Overview
The approval system follows a layered architecture:
- Presentation Layer: Frontend pages and hooks integrate with a Zustand store and service layer.
- API Layer: Express routes enforce authentication and authorization, then call controllers.
- Application Layer: Controllers delegate to the approval engine service.
- Domain Layer: Models represent approval flows, expenses, users, and roles.
- Data Access: Mongoose models persist and query approval-related data.

```mermaid
graph TB
Client["Browser"]
FE["Frontend Pages<br/>ApprovalBoard.jsx, PendingApprovals.jsx"]
Store["Zustand Store<br/>useApprovalStore.js"]
Service["Frontend Service<br/>approvalService.js"]
Router["Express Router<br/>routes/approvals.js"]
Controller["Controller<br/>approvalController.js"]
Engine["Approval Engine Service<br/>approvalEngineService.js"]
Flow["Model: ApprovalFlow.js"]
Expense["Model: Expense.js"]
User["Model: User.js"]
Role["Model: Role.js"]
Auth["Middleware: auth.js"]
Client --> FE
FE --> Store
Store --> Service
Service --> Router
Router --> Auth
Router --> Controller
Controller --> Engine
Engine --> Flow
Engine --> Expense
Engine --> User
Engine --> Role
```

**Diagram sources**
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [PendingApprovals.jsx:1-20](file://frontend/src/pages/Approvals/PendingApprovals.jsx#L1-L20)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)

## Detailed Component Analysis

### Approval Chain Initialization
The engine builds an approval chain from a matching flow:
- Finds a flow by conditions or falls back to auto-approval.
- Resolves approvers either by specific user or by role within the company.
- Sets the first approver as current and subsequent ones as "waiting".

```mermaid
flowchart TD
Start(["initializeApprovalChain"]) --> FindFlow["Find matching ApprovalFlow"]
FindFlow --> Found{"Flow found?"}
Found --> |No| AutoApprove["Set status=APPROVED<br/>Save expense"]
Found --> |Yes| BuildChain["Build approvalChain from levels"]
BuildChain --> ResolveApprovers["Resolve approvers:<br/>specific or role-based"]
ResolveApprovers --> SetCurrent["Set first approver as current"]
SetCurrent --> Save["Save expense"]
AutoApprove --> End(["Return"])
Save --> End
```

**Diagram sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [Expense.js:151-161](file://backend/models/Expense.js#L151-L161)

**Section sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [Expense.js:151-161](file://backend/models/Expense.js#L151-L161)

### Decision Processing Workflow
Processing a decision involves:
- Verifying the current approver for the pending item.
- Recording the decision and comments.
- Handling rejections immediately.
- Evaluating parallel thresholds per level.
- Activating next level approvers or finalizing approval.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "routes/approvals.js"
participant CTRL as "approvalController.js"
participant SVC as "approvalEngineService.js"
participant MODEL as "Expense.js"
FE->>API : POST /api/approvals/ : expenseId/decide
API->>CTRL : decideOnApproval()
CTRL->>SVC : processDecision(expenseId, approverId, decision, comments)
SVC->>MODEL : Load expense with populated fields
SVC->>SVC : Verify approver is authorized and pending
SVC->>MODEL : Update approval item (status, comments, decidedAt)
SVC->>SVC : If rejected -> set expense status REJECTED
SVC->>SVC : If parallel level -> check percentage threshold
SVC->>MODEL : Activate next level approvers or set APPROVED
SVC-->>CTRL : Result {completed, approved, status}
CTRL-->>FE : JSON response
```

**Diagram sources**
- [approvals.js:23-26](file://backend/routes/approvals.js#L23-L26)
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [Expense.js:164-200](file://backend/models/Expense.js#L164-L200)

**Section sources**
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [Expense.js:164-200](file://backend/models/Expense.js#L164-L200)

### Parallel Approval Coordination
Parallel approvals are supported by percentage thresholds per level:
- The engine counts approvals in the level and compares against the required percentage.
- If threshold not met, it waits for more approvals; otherwise, it activates the next level.

```mermaid
flowchart TD
Enter(["processDecision"]) --> LoadFlow["Load ApprovalFlow and level config"]
LoadFlow --> HasThreshold{"percentageRequired set?"}
HasThreshold --> |No| NextStep["Proceed to next level logic"]
HasThreshold --> |Yes| Count["Count approvals in level"]
Count --> Calc["Compute approval percentage"]
Calc --> Met{">= required?"}
Met --> |No| Wait["Return waitingForMore"]
Met --> |Yes| NextStep
NextStep --> ActivateNext["Activate next level approvers"]
ActivateNext --> Finalize{"Any next approvers?"}
Finalize --> |Yes| SetCurrent["Set current approver"]
Finalize --> |No| Approve["Set status APPROVED"]
SetCurrent --> Save["Save expense"]
Approve --> Save
Save --> Exit(["Return result"])
```

**Diagram sources**
- [approvalEngineService.js:113-133](file://backend/services/approvalEngineService.js#L113-L133)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)
- [approvalEngineService.js:135-158](file://backend/services/approvalEngineService.js#L135-L158)

**Section sources**
- [approvalEngineService.js:113-133](file://backend/services/approvalEngineService.js#L113-L133)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)
- [approvalEngineService.js:135-158](file://backend/services/approvalEngineService.js#L135-L158)

### Conditional Approval Flows
Approval flows support conditional triggers and hybrid conditions:
- Triggers: amount threshold, categories, departments.
- Conditions: amount comparisons, category equality/inclusion, and hybrid logic (AND/OR).

```mermaid
flowchart TD
Start(["findMatchingFlow"]) --> LoadFlows["Load active flows for company"]
LoadFlows --> ForEach["For each flow"]
ForEach --> CheckTriggers["matchesConditions?<br/>amount ≥ threshold<br/>category in list"]
CheckTriggers --> |Yes| ReturnFlow["Return matching flow"]
CheckTriggers --> |No| NextFlow["Next flow"]
NextFlow --> ForEach
ForEach --> |End| Default["Return default flow"]
ReturnFlow --> End(["Done"])
Default --> End
```

**Diagram sources**
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)

**Section sources**
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)

### Pending Approvals Retrieval and Notifications
- Pending approvals are fetched by the current approver ID and pending status.
- The frontend store fetches and displays pending approvals, enabling managers to review and decide.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "routes/approvals.js"
participant CTRL as "approvalController.js"
participant SVC as "approvalEngineService.js"
participant MODEL as "Expense.js"
FE->>API : GET /api/approvals/pending
API->>CTRL : getPendingApprovals()
CTRL->>SVC : getPendingApprovals(userId)
SVC->>MODEL : Find expenses by currentApproverId and status
SVC-->>CTRL : Expenses with populated user/company
CTRL-->>FE : JSON {success, data : {approvals, count}}
```

**Diagram sources**
- [approvals.js:23-24](file://backend/routes/approvals.js#L23-L24)
- [approvalController.js:9-23](file://backend/controllers/approvalController.js#L9-L23)
- [approvalEngineService.js:187-198](file://backend/services/approvalEngineService.js#L187-L198)
- [Expense.js:189-197](file://backend/models/Expense.js#L189-L197)

**Section sources**
- [approvals.js:23-24](file://backend/routes/approvals.js#L23-L24)
- [approvalController.js:9-23](file://backend/controllers/approvalController.js#L9-L23)
- [approvalEngineService.js:187-198](file://backend/services/approvalEngineService.js#L187-L198)
- [Expense.js:189-197](file://backend/models/Expense.js#L189-L197)

### Approval History and Status Propagation
- Approval history returns the chain with approver identities and decisions.
- Status transitions propagate from rejection to approval, with timestamps recorded.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "routes/approvals.js"
participant CTRL as "approvalController.js"
participant SVC as "approvalEngineService.js"
participant MODEL as "Expense.js"
FE->>API : GET /api/approvals/ : expenseId/history
API->>CTRL : getApprovalHistory()
CTRL->>SVC : getApprovalHistory(expenseId)
SVC->>MODEL : Populate approvalChain.approverId and company
SVC-->>CTRL : {expenseId, status, approvalChain, progress}
CTRL-->>FE : JSON response
```

**Diagram sources**
- [approvals.js:25-26](file://backend/routes/approvals.js#L25-L26)
- [approvalController.js:56-70](file://backend/controllers/approvalController.js#L56-L70)
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)
- [Expense.js:201-205](file://backend/models/Expense.js#L201-L205)

**Section sources**
- [approvals.js:25-26](file://backend/routes/approvals.js#L25-L26)
- [approvalController.js:56-70](file://backend/controllers/approvalController.js#L56-L70)
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)
- [Expense.js:201-205](file://backend/models/Expense.js#L201-L205)

### Dynamic Approver Assignment and Delegation
- Specific approver override per level allows delegation to designated users.
- Role-based assignment selects active users with the required role.
- Auto-assignment helper supports selecting a single approver when needed.

```mermaid
flowchart TD
Start(["autoAssignApprover"]) --> LoadFlow["Load ApprovalFlow"]
LoadFlow --> LevelCfg["Get level config"]
LevelCfg --> Specific{"specificApproverId set?"}
Specific --> |Yes| ReturnSpecific["Return specific approverId"]
Specific --> |No| RoleBased["Find active users by role"]
RoleBased --> LimitOne["Limit to 1 user"]
LimitOne --> Found{"Users found?"}
Found --> |Yes| ReturnUser["Return first user"]
Found --> |No| ReturnNull["Return null"]
ReturnSpecific --> End(["Done"])
ReturnUser --> End
ReturnNull --> End
```

**Diagram sources**
- [approvalEngineService.js:225-245](file://backend/services/approvalEngineService.js#L225-L245)
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)

**Section sources**
- [approvalEngineService.js:225-245](file://backend/services/approvalEngineService.js#L225-L245)
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)

### Approval Flow Management (Admin)
- Create, read, update, delete, and set default approval flows.
- Authorization ensures only admins can modify flows.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "routes/approvals.js"
participant CTRL as "approvalController.js"
participant MODEL as "ApprovalFlow.js"
FE->>API : POST/GET/PUT/DELETE /api/approvals/flows*
API->>CTRL : create/update/delete/get flows
CTRL->>MODEL : CRUD operations with populate and validations
MODEL-->>CTRL : Flow documents
CTRL-->>FE : JSON responses
```

**Diagram sources**
- [approvals.js:28-34](file://backend/routes/approvals.js#L28-L34)
- [approvalController.js:72-215](file://backend/controllers/approvalController.js#L72-L215)
- [ApprovalFlow.js:142-161](file://backend/models/ApprovalFlow.js#L142-L161)

**Section sources**
- [approvals.js:28-34](file://backend/routes/approvals.js#L28-L34)
- [approvalController.js:72-215](file://backend/controllers/approvalController.js#L72-L215)
- [ApprovalFlow.js:142-161](file://backend/models/ApprovalFlow.js#L142-L161)

## Dependency Analysis
- Controllers depend on the approval engine service and constants.
- The approval engine depends on models for flows, expenses, users, and roles.
- Routes depend on middleware for authentication and authorization.
- Frontend services depend on the backend API endpoints.

```mermaid
graph LR
Controller["approvalController.js"] --> Service["approvalEngineService.js"]
Controller --> Constants["constants.js"]
Service --> FlowModel["ApprovalFlow.js"]
Service --> ExpenseModel["Expense.js"]
Service --> UserModel["User.js"]
Service --> RoleModel["Role.js"]
Routes["approvals.js"] --> Controller
Routes --> Auth["auth.js"]
FE_Store["useApprovalStore.js"] --> FE_Service["approvalService.js"]
FE_Service --> Routes
```

**Diagram sources**
- [approvalController.js:1-4](file://backend/controllers/approvalController.js#L1-L4)
- [approvalEngineService.js:1-5](file://backend/services/approvalEngineService.js#L1-L5)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)

**Section sources**
- [approvalController.js:1-4](file://backend/controllers/approvalController.js#L1-L4)
- [approvalEngineService.js:1-5](file://backend/services/approvalEngineService.js#L1-L5)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)

## Performance Considerations
- Indexes on expense queries (company, status, date) improve retrieval performance.
- Population-heavy operations (user/company) should be minimized; use selective population and pagination for large datasets.
- Parallel threshold checks are O(n) per level; keep levels reasonably sized.
- Consider caching frequently accessed flows and user lists for repeated decisions.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unauthorized decision: Ensure the approver is the current pending approver for the expense.
- Flow not found: Verify triggers and conditions match the expense; confirm default flow exists.
- Rejected expense: Decision immediately sets status to rejected; verify logs and history.
- Partial approvals in parallel: Threshold not met; wait for more approvals or adjust percentage requirement.
- Approver availability: Role-based approvers must be active; ensure users are active and assigned to the company.

**Section sources**
- [approvalEngineService.js:86-94](file://backend/services/approvalEngineService.js#L86-L94)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [Expense.js:178-182](file://backend/models/Expense.js#L178-L182)
- [approvalEngineService.js:117-133](file://backend/services/approvalEngineService.js#L117-L133)
- [User.js:57-60](file://backend/models/User.js#L57-L60)

## Conclusion
The multi-level approval system supports sequential and parallel approvals, conditional flows, and dynamic approver assignment. It provides robust decision processing, history tracking, and admin-managed flows. By leveraging role-based assignment, specific approver overrides, and threshold-based parallelism, organizations can tailor approval processes to their governance needs while maintaining auditability and scalability.