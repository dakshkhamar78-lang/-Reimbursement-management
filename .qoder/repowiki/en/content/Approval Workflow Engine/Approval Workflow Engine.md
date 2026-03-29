# Approval Workflow Engine

<cite>
**Referenced Files in This Document**
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvals.js](file://backend/routes/approvals.js)
- [constants.js](file://backend/config/constants.js)
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [analyticsController.js](file://backend/controllers/analyticsController.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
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
This document describes the multi-level approval workflow engine that powers configurable approval chains and decision processing. It explains how sequential and parallel approval workflows operate, how conditional approval rules are evaluated, how flows are configured and triggered, and how approval history and audit trails are maintained. It also documents manager dashboards and analytics, practical examples for building approval flows, and guidance for extending the system with custom rules and external integrations.

## Project Structure
The approval workflow spans backend models, services, controllers, routes, and frontend UI components. The backend uses Mongoose for persistence, Express for routing, and a dedicated service layer to orchestrate approval logic. The frontend provides a manager dashboard for reviewing and deciding on pending expenses.

```mermaid
graph TB
subgraph "Frontend"
AB["ApprovalBoard.jsx"]
AS["approvalService.js"]
end
subgraph "Backend"
R["approvals.js"]
AC["approvalController.js"]
AES["approvalEngineService.js"]
AF["ApprovalFlow.js"]
EX["Expense.js"]
C["constants.js"]
EH["errorHandler.js"]
end
AB --> AS
AS --> R
R --> AC
AC --> AES
AES --> AF
AES --> EX
AC --> EX
AC --> AF
AC --> C
R --> EH
```

**Diagram sources**
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [approvals.js](file://backend/routes/approvals.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)

## Core Components
- ApprovalFlow model defines the approval chain structure, levels, optional specific approvers, and trigger conditions.
- Expense model stores the approval chain items, current approver, and status, with virtuals for progress and needsApproval.
- ApprovalEngineService orchestrates initialization of approval chains, decision processing, percentage thresholds for parallel approvals, and conditional rule evaluation.
- approvalController exposes endpoints for managing flows and decisions and retrieving histories.
- Frontend ApprovalBoard renders pending approvals and submits decisions via approvalService.

Key capabilities:
- Configurable approval chains with sequential and parallel levels.
- Conditional flows based on amount thresholds, categories, and hybrid combinations.
- Approval history and audit trail via the approval chain items.
- Manager dashboards and analytics for monitoring and insights.

**Section sources**
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)
- [approvalEngineService.js:7-73](file://backend/services/approvalEngineService.js#L7-L73)
- [approvalController.js:6-216](file://backend/controllers/approvalController.js#L6-L216)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)

## Architecture Overview
The approval workflow follows a request-response pattern:
- An expense is submitted and associated with an approval flow (explicitly or via default).
- The service builds an approval chain from the flow’s levels.
- Managers receive notifications to review pending expenses.
- Decisions are recorded in the approval chain with comments and timestamps.
- Finalization occurs when either a rejection ends the process or all levels are satisfied.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express Routes"
participant CTRL as "approvalController"
participant SVC as "ApprovalEngineService"
participant FLOW as "ApprovalFlow"
participant EXP as "Expense"
FE->>API : "POST /approvals/ : expenseId/decide"
API->>CTRL : "decideOnApproval()"
CTRL->>SVC : "processDecision(expenseId, approverId, decision, comments)"
SVC->>EXP : "load expense with populated chain"
SVC->>FLOW : "load flow for expense"
SVC->>SVC : "evaluate decision and thresholds"
SVC->>EXP : "update chain item and status"
SVC-->>CTRL : "result {completed, approved, status}"
CTRL-->>FE : "JSON response"
```

**Diagram sources**
- [approvals.js:20-34](file://backend/routes/approvals.js#L20-L34)
- [approvalController.js:25-54](file://backend/controllers/approvalController.js#L25-L54)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [Expense.js:163-200](file://backend/models/Expense.js#L163-L200)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)

## Detailed Component Analysis

### ApprovalFlow Model
Defines the approval flow schema, levels, and conditions. Supports:
- Levels with approver roles or specific users.
- Percentage thresholds per level for parallel approvals.
- Trigger conditions (amount threshold, categories, departments).
- Matching logic to select a flow for an expense or fall back to default.

```mermaid
classDiagram
class ApprovalFlow {
+string companyId
+string name
+string type
+array levels
+string description
+boolean isActive
+boolean isDefault
+object triggers
+matchesConditions(expense) boolean
+getApproversForLevel(level) array
+static findDefaultForCompany(companyId)
+static findMatchingFlow(companyId, expense)
}
class Level {
+number level
+ObjectId approverRoleId
+ObjectId specificApproverId
+number percentageRequired
+object condition
}
ApprovalFlow --> Level : "contains"
```

**Diagram sources**
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

**Section sources**
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

### Expense Model
Stores the approval chain items, current approver, and status. Includes:
- Approval chain item schema with approverId, level, status, comments, and decidedAt.
- Methods to initialize approval chains and process decisions.
- Virtuals for needsApproval and approvalProgress.

```mermaid
classDiagram
class Expense {
+ObjectId userId
+ObjectId companyId
+ObjectId approvalFlowId
+number amount
+string category
+string description
+date date
+string status
+ObjectId currentApproverId
+array approvalChain
+initializeApprovalChain(approvers)
+processDecision(approverId, decision, comments)
+virtual needsApproval
+virtual approvalProgress
}
class ApprovalChainItem {
+ObjectId approverId
+number level
+string status
+string comments
+date decidedAt
}
Expense --> ApprovalChainItem : "has many"
```

**Diagram sources**
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)

**Section sources**
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

### ApprovalEngineService
Core service implementing:
- Initialization of approval chains from a flow.
- Decision processing, including rejections and moving to next levels.
- Percentage threshold checks for parallel approvals.
- Conditional rule evaluation (amount, category, hybrid).
- Retrieving pending approvals and approval history.

```mermaid
flowchart TD
Start(["Initialize Chain"]) --> LoadFlow["Load matching ApprovalFlow"]
LoadFlow --> Found{"Flow found?"}
Found --> |No| AutoApprove["Auto-approve if no flow"]
Found --> |Yes| BuildChain["Build approvalChain from levels"]
BuildChain --> FirstApprover["Set currentApproverId to first"]
FirstApprover --> Save["Save expense"]
AutoApprove --> Save
Save --> Decision(["Process Decision"])
Decision --> CheckAuth["Verify approver is current and pending"]
CheckAuth --> Rejected{"Decision == REJECTED?"}
Rejected --> |Yes| Reject["Set status REJECTED and save"]
Rejected --> |No| Threshold{"Has percentage threshold?"}
Threshold --> |Yes| CheckPct["checkPercentageThreshold()"]
CheckPct --> Below{"Threshold met?"}
Below --> |No| Wait["Return waiting for more approvals"]
Below --> |Yes| NextLevel["Activate next level approvers"]
Threshold --> |No| NextLevel
NextLevel --> Done{"Any next approvers?"}
Done --> |Yes| Activate["Set next approvers to PENDING"]
Done --> |No| Approve["Set status APPROVED and clear currentApprover"]
Activate --> Save
Approve --> Save
```

**Diagram sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [approvalEngineService.js:171-185](file://backend/services/approvalEngineService.js#L171-L185)

**Section sources**
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)

### Controllers and Routes
- Routes define endpoints for pending approvals, decisions, history, and flow management.
- Controllers delegate to the service and return standardized JSON responses.
- Authorization middleware restricts access to managers/admins for decisions and flows.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Router as "approvals.js"
participant Controller as "approvalController.js"
participant Service as "approvalEngineService.js"
Client->>Router : "GET /approvals/pending"
Router->>Controller : "getPendingApprovals()"
Controller->>Service : "getPendingApprovals(userId)"
Service-->>Controller : "expenses[]"
Controller-->>Client : "{success, data : {approvals, count}}"
Client->>Router : "POST /approvals/ : expenseId/decide"
Router->>Controller : "decideOnApproval()"
Controller->>Service : "processDecision(...)"
Service-->>Controller : "result"
Controller-->>Client : "{success, data}"
```

**Diagram sources**
- [approvals.js:20-34](file://backend/routes/approvals.js#L20-L34)
- [approvalController.js:6-70](file://backend/controllers/approvalController.js#L6-L70)
- [approvalEngineService.js:187-198](file://backend/services/approvalEngineService.js#L187-L198)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)

### Frontend Manager Dashboard
- ApprovalBoard lists pending approvals, shows summary stats, and opens a modal to approve or reject with optional comments.
- Uses approvalService to call backend endpoints.

```mermaid
sequenceDiagram
participant UI as "ApprovalBoard.jsx"
participant Svc as "approvalService.js"
participant BE as "approvalController.js"
UI->>Svc : "getPendingApprovals()"
Svc->>BE : "GET /approvals/pending"
BE-->>Svc : "approvals[]"
Svc-->>UI : "approvals[]"
UI->>Svc : "makeDecision(expenseId, {decision, comments})"
Svc->>BE : "POST /approvals/{id}/decide"
BE-->>Svc : "result"
Svc-->>UI : "result"
```

**Diagram sources**
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [approvalController.js:25-54](file://backend/controllers/approvalController.js#L25-L54)

**Section sources**
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)

### Conditional Approval Rules
Conditional flows support:
- Amount-based conditions with operators (greater than, less than, equal, etc.).
- Category-based conditions (equal, in array, not equal).
- Hybrid conditions combining multiple rules with AND/OR logic.

Evaluation is performed against the expense payload to determine whether a flow applies.

**Section sources**
- [ApprovalFlow.js:99-117](file://backend/models/ApprovalFlow.js#L99-L117)
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)
- [constants.js:26-30](file://backend/config/constants.js#L26-L30)

### Approval History and Audit Trails
- Each approval chain item stores approverId, level, status, comments, and decidedAt.
- Approval history endpoint returns the full chain, status, and progress for auditing.

**Section sources**
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)
- [approvalController.js:56-70](file://backend/controllers/approvalController.js#L56-L70)
- [approvalEngineService.js:200-216](file://backend/services/approvalEngineService.js#L200-L216)

### Manager Dashboards and Analytics
- Analytics endpoints provide dashboard metrics, category breakdowns, trends, recent expenses, average approval time, and departmental summaries.
- These complement the approval board by offering oversight and reporting.

**Section sources**
- [analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)

## Dependency Analysis
The approval system exhibits clear separation of concerns:
- Routes depend on controllers.
- Controllers depend on the approval engine service.
- The service depends on models for flows and expenses.
- Frontend depends on service layer for API interactions.

```mermaid
graph LR
FE["ApprovalBoard.jsx"] --> FS["approvalService.js"]
FS --> RT["approvals.js"]
RT --> CT["approvalController.js"]
CT --> SV["approvalEngineService.js"]
SV --> FL["ApprovalFlow.js"]
SV --> EX["Expense.js"]
CT --> EX
CT --> FL
CT --> CN["constants.js"]
```

**Diagram sources**
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [approvals.js](file://backend/routes/approvals.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

## Performance Considerations
- Indexes on Expense and ApprovalFlow improve query performance for company-scoped lookups, statuses, and timestamps.
- Parallel approvals with percentage thresholds reduce latency by allowing early completion when thresholds are met.
- Virtuals for approvalProgress and needsApproval avoid recomputation in UI logic.
- Recommendation: Consider background aggregation jobs for analytics to offload heavy computations from request paths.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unauthorized decision attempts: Ensure the approver is the current pending approver for the expense.
- Duplicate default flows: Only one default flow per company is allowed; toggling sets others to non-default.
- Validation errors: Express validators enforce decision values and flow creation parameters.
- Token errors: JWT-related errors return appropriate 401 responses.

**Section sources**
- [approvalEngineService.js:75-94](file://backend/services/approvalEngineService.js#L75-L94)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)
- [approvals.js:8-18](file://backend/routes/approvals.js#L8-L18)
- [errorHandler.js:27-36](file://backend/middleware/errorHandler.js#L27-L36)

## Conclusion
The approval workflow engine provides a flexible, configurable system supporting sequential and parallel approval chains, conditional triggers, robust history and audit trails, and manager dashboards. Its modular design enables extension with custom rules and integration points for advanced scenarios.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Examples

- Creating a sequential approval flow:
  - Define levels with approver roles or specific users.
  - Keep percentageRequired unset for sequential progression.
  - Use triggers to apply the flow to expenses meeting criteria.

- Configuring parallel approvals:
  - Set percentageRequired per level to require a minimum approval percentage.
  - Populate multiple approvers at the same level; the system activates waiting approvers upon threshold.

- Handling approval decisions:
  - Managers submit decisions via the approval board; comments are stored in the approval chain.
  - Rejections terminate the chain; approvals move to the next level or finalize.

- Common workflow scenarios:
  - Department-specific flows: Use triggers with departments.
  - Category exceptions: Configure hybrid conditions for multi-field rules.
  - Escalation rules: Implement higher levels or specific approvers for repeated rejections.

- Approval chain optimization:
  - Reduce unnecessary parallel levels for low-value expenses.
  - Use conditional triggers to route only relevant expenses to complex flows.

- Integrating with external approval systems:
  - Extend the service layer to call external APIs during decision processing.
  - Store external identifiers and statuses in the approval chain items for traceability.

**Section sources**
- [ApprovalFlow.js:119-161](file://backend/models/ApprovalFlow.js#L119-L161)
- [approvalEngineService.js:113-169](file://backend/services/approvalEngineService.js#L113-L169)
- [ApprovalBoard.jsx:23-49](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L23-L49)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)