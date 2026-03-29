# Conditional Rules and Logic

<cite>
**Referenced Files in This Document**
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Expense.js](file://backend/models/Expense.js)
- [approvalController.js](file://backend/controllers/approvalController.js)
- [approvals.js](file://backend/routes/approvals.js)
- [constants.js](file://backend/config/constants.js)
- [approvalService.js](file://frontend/src/services/approvalService.js)
- [useApprovalStore.js](file://frontend/src/store/useApprovalStore.js)
- [ManagerDashboard.jsx](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx)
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
This document explains the conditional approval rules and logic powering dynamic approval determination, rule-based routing, and intelligent workflow selection. It covers conditional trigger evaluation, approval amount thresholds, expense category rules, and geographic restrictions. It also documents rule precedence, conflict resolution, and rule inheritance patterns, and provides practical examples for implementing conditional approval logic across different expense types, amount bands, category-specific workflows, and regional requirements. Guidance is included for testing, debugging, and maintaining consistency across approval flows.

## Project Structure
The approval system spans backend services, models, controllers, and routes, with a frontend integration layer that surfaces pending approvals and approval workflows.

```mermaid
graph TB
subgraph "Frontend"
FE_API["approvalService.js"]
FE_STORE["useApprovalStore.js"]
FE_DASH["ManagerDashboard.jsx"]
end
subgraph "Backend"
ROUTES["approvals.js"]
CTRL["approvalController.js"]
ENGINE["approvalEngineService.js"]
MODEL_FLOW["ApprovalFlow.js"]
MODEL_EXPENSE["Expense.js"]
CONST["constants.js"]
end
FE_API --> ROUTES
FE_STORE --> FE_API
FE_DASH --> FE_STORE
ROUTES --> CTRL
CTRL --> ENGINE
ENGINE --> MODEL_FLOW
ENGINE --> MODEL_EXPENSE
MODEL_FLOW --> CONST
MODEL_EXPENSE --> CONST
```

**Diagram sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)

**Section sources**
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)

## Core Components
- Approval Engine Service: Central logic for evaluating conditional rules, initializing approval chains, processing decisions, and managing parallel thresholds.
- Approval Flow Model: Defines workflow levels, approver roles, optional specific approvers, parallel approval percentages, and conditional triggers.
- Expense Model: Stores expense attributes (amount, category, currency, metadata) and the approval chain with per-level statuses.
- Controllers and Routes: Expose endpoints for pending approvals, decisions, history, and workflow CRUD operations.
- Frontend Integration: Services and stores orchestrate fetching and decision-making, while dashboards surface pending approvals.

Key capabilities:
- Conditional trigger evaluation via amount thresholds and category filters.
- Rule-based routing to matching approval flows.
- Intelligent workflow selection with default fallback.
- Parallel approval thresholds and hybrid rule combinations.

**Section sources**
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)

## Architecture Overview
The approval lifecycle begins when an expense is created. The engine selects a matching approval flow based on triggers, initializes the approval chain, and routes decisions through parallel or sequential levels. Decisions are persisted with per-level tracking and can trigger auto-approval if no flow matches.

```mermaid
sequenceDiagram
participant Client as "Client"
participant FE as "Frontend Store"
participant API as "Routes"
participant Ctrl as "Controller"
participant Eng as "ApprovalEngineService"
participant Flow as "ApprovalFlow Model"
participant Exp as "Expense Model"
Client->>FE : "Submit expense"
FE->>API : "POST /expenses"
API->>Ctrl : "Create expense"
Ctrl->>Eng : "initializeApprovalChain(expense)"
Eng->>Flow : "findMatchingFlow(companyId, expense)"
Flow-->>Eng : "matching flow or default"
Eng->>Exp : "build approvalChain"
Exp-->>Eng : "saved expense with chain"
Eng-->>Ctrl : "initialized result"
Ctrl-->>FE : "success response"
Client->>FE : "Review pending approvals"
FE->>API : "GET /approvals/pending"
API->>Ctrl : "getPendingApprovals(userId)"
Ctrl->>Eng : "getPendingApprovals(userId)"
Eng->>Exp : "find pending by currentApproverId"
Exp-->>Eng : "expenses list"
Eng-->>Ctrl : "expenses"
Ctrl-->>FE : "pending approvals"
Client->>FE : "Approve/Reject"
FE->>API : "POST /approvals/ : id/decide"
API->>Ctrl : "decideOnApproval"
Ctrl->>Eng : "processDecision(expenseId, approverId, decision)"
Eng->>Exp : "update approvalChain and status"
Exp-->>Eng : "updated expense"
Eng-->>Ctrl : "result"
Ctrl-->>FE : "decision outcome"
```

**Diagram sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:147-161](file://backend/models/ApprovalFlow.js#L147-L161)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [approvalController.js:9-70](file://backend/controllers/approvalController.js#L9-L70)
- [approvals.js:20-34](file://backend/routes/approvals.js#L20-L34)

## Detailed Component Analysis

### Conditional Trigger Evaluation and Rule Matching
Conditional triggers enable rule-based routing to appropriate approval flows. Triggers support:
- Amount threshold: Only expenses meeting or exceeding a minimum amount activate the flow.
- Category filter: Only expenses whose category is included in configured categories match.
- Department filter: Optional department-based filtering is supported by the schema.

Rule precedence and inheritance:
- Matching occurs against all active flows; the first that satisfies triggers wins.
- If none match, the default flow is applied.
- Only one default flow exists per company, enforced by pre-save logic.

```mermaid
flowchart TD
Start(["Evaluate Flow Triggers"]) --> CheckAmt["Check amountThreshold"]
CheckAmt --> AmtPass{"Amount >= threshold?"}
AmtPass --> |No| Reject["Reject flow"]
AmtPass --> |Yes| CheckCat["Check categories inclusion"]
CheckCat --> CatPass{"Category in list?"}
CatPass --> |No| Reject
CatPass --> |Yes| Accept["Accept flow"]
```

**Diagram sources**
- [ApprovalFlow.js:100-117](file://backend/models/ApprovalFlow.js#L100-L117)

**Section sources**
- [ApprovalFlow.js:76-117](file://backend/models/ApprovalFlow.js#L76-L117)
- [constants.js:20-30](file://backend/config/constants.js#L20-L30)

### Conditional Approval Rules Engine
The engine evaluates three rule types:
- Amount rules: Greater-than, greater-than-or-equal, less-than, less-than-or-equal, equal comparisons against expense amount.
- Category rules: Equal, inclusion in array, not-equal comparisons against expense category.
- Hybrid rules: Combine multiple amount/category rules with AND/OR logic.

Evaluation logic:
- If no condition is provided, the rule is considered satisfied.
- Hybrid rules compute per-subrule outcomes and combine with the specified logic.

```mermaid
flowchart TD
Enter(["evaluateCondition"]) --> HasCond{"Has condition?"}
HasCond --> |No| True["Return true"]
HasCond --> |Yes| Type{"condition.type"}
Type --> |amount| EvalAmt["evaluateAmountCondition"]
Type --> |category| EvalCat["evaluateCategoryCondition"]
Type --> |hybrid| EvalHyb["evaluateHybridCondition"]
EvalAmt --> End(["return boolean"])
EvalCat --> End
EvalHyb --> End
```

**Diagram sources**
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)

**Section sources**
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)
- [constants.js:26-30](file://backend/config/constants.js#L26-L30)

### Approval Chain Initialization and Routing
Initialization builds the approval chain from the selected flow’s levels:
- For each level, either a specific approver is used or all users with the required role are considered.
- Parallel approvals can require a percentage threshold to advance.
- The first approver becomes the current approver; subsequent levels start as “waiting” until activated.

```mermaid
sequenceDiagram
participant Eng as "ApprovalEngineService"
participant Flow as "ApprovalFlow"
participant Exp as "Expense"
participant User as "User"
Eng->>Flow : "findMatchingFlow(companyId, expense)"
Flow-->>Eng : "flow or default"
Eng->>Exp : "set approvalFlowId"
loop "for each level"
alt "specificApproverId"
Eng->>User : "findById(specificApproverId)"
User-->>Eng : "approver"
else "role-based"
Eng->>User : "find({roleId, isActive})"
User-->>Eng : "approvers"
end
Eng->>Exp : "push approver(s) into approvalChain"
end
Eng->>Exp : "set currentApproverId"
Exp-->>Eng : "saved"
```

**Diagram sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:119-140](file://backend/models/ApprovalFlow.js#L119-L140)

**Section sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)

### Decision Processing and Parallel Thresholds
Decision processing validates the current approver, records the decision, and advances the chain:
- Rejection immediately finalizes the expense as rejected.
- For parallel levels, a percentage threshold determines whether to wait for more approvals or proceed.
- Next-level approvers are activated when available; otherwise, the expense is approved and the chain ends.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Routes"
participant Ctrl as "Controller"
participant Eng as "ApprovalEngineService"
participant Flow as "ApprovalFlow"
participant Exp as "Expense"
FE->>API : "POST /approvals/ : id/decide"
API->>Ctrl : "decideOnApproval"
Ctrl->>Eng : "processDecision(expenseId, approverId, decision)"
Eng->>Exp : "find expense with populated chain"
Eng->>Eng : "verify current approver"
alt "rejected"
Eng->>Exp : "status=REJECTED"
Exp-->>Eng : "saved"
else "approved"
Eng->>Flow : "load flow and level config"
opt "percentageRequired"
Eng->>Eng : "checkPercentageThreshold"
alt "threshold not met"
Eng-->>Ctrl : "waitingForMore"
end
end
Eng->>Exp : "advance chain or finalize"
Exp-->>Eng : "saved"
end
Eng-->>Ctrl : "result"
Ctrl-->>FE : "response"
```

**Diagram sources**
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)

**Section sources**
- [approvalController.js:28-54](file://backend/controllers/approvalController.js#L28-L54)
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)

### Workflow Management and Defaults
Administrators can create, update, delete, and set default approval flows. The system enforces a single default per company and applies it when no explicit flow matches.

```mermaid
classDiagram
class ApprovalFlow {
+companyId
+name
+type
+levels[]
+description
+isActive
+isDefault
+triggers
+matchesConditions(expense) bool
+getApproversForLevel(level) User[]
+static findDefaultForCompany(companyId) ApprovalFlow
+static findMatchingFlow(companyId, expense) ApprovalFlow
}
class Level {
+level int
+approverRoleId
+specificApproverId
+percentageRequired number
+condition
}
ApprovalFlow "1" --> "*" Level : "contains"
```

**Diagram sources**
- [ApprovalFlow.js:4-83](file://backend/models/ApprovalFlow.js#L4-L83)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)

**Section sources**
- [approvalController.js:75-215](file://backend/controllers/approvalController.js#L75-L215)
- [approvals.js:28-34](file://backend/routes/approvals.js#L28-L34)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)
- [ApprovalFlow.js:142-161](file://backend/models/ApprovalFlow.js#L142-L161)

### Frontend Integration and User Experience
The frontend integrates with approval endpoints to:
- Fetch pending approvals for the current manager.
- Display pending counts and lists on the manager dashboard.
- Submit decisions and update the UI optimistically.

```mermaid
sequenceDiagram
participant Dash as "ManagerDashboard"
participant Store as "useApprovalStore"
participant API as "approvalService"
participant BE as "Backend"
Dash->>Store : "fetchPendingApprovals()"
Store->>API : "GET /approvals/pending"
API->>BE : "GET /api/approvals/pending"
BE-->>API : "pending approvals"
API-->>Store : "response"
Store-->>Dash : "pending list"
Dash->>Store : "makeDecision(expenseId, {decision})"
Store->>API : "POST /approvals/ : id/decide"
API->>BE : "POST /api/approvals/ : id/decide"
BE-->>API : "result"
API-->>Store : "response"
Store-->>Dash : "remove from pending list"
```

**Diagram sources**
- [ManagerDashboard.jsx:10-27](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L10-L27)
- [useApprovalStore.js:14-69](file://frontend/src/store/useApprovalStore.js#L14-L69)
- [approvalService.js:7-23](file://frontend/src/services/approvalService.js#L7-L23)
- [approvals.js:23-26](file://backend/routes/approvals.js#L23-L26)

**Section sources**
- [ManagerDashboard.jsx:1-148](file://frontend/src/pages/Dashboard/ManagerDashboard.jsx#L1-L148)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)

## Dependency Analysis
- Controllers depend on the Approval Engine Service for business logic.
- The Approval Engine Service depends on the Approval Flow and Expense models for persistence and retrieval.
- Approval Flow and Expense models rely on shared constants for enums and statuses.
- Frontend services depend on backend routes for approval operations.

```mermaid
graph LR
FE["approvalService.js"] --> RT["approvals.js"]
ST["useApprovalStore.js"] --> FE
RT --> CTRL["approvalController.js"]
CTRL --> ENG["approvalEngineService.js"]
ENG --> FLOW["ApprovalFlow.js"]
ENG --> EXP["Expense.js"]
FLOW --> CONST["constants.js"]
EXP --> CONST
```

**Diagram sources**
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [approvalController.js:1-216](file://backend/controllers/approvalController.js#L1-L216)
- [approvals.js:1-37](file://backend/routes/approvals.js#L1-L37)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [approvalService.js:1-62](file://frontend/src/services/approvalService.js#L1-L62)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)

## Performance Considerations
- Indexes on expense and approval chain fields improve query performance for pending approvals and status filtering.
- Parallel thresholds reduce the number of required approvals, potentially speeding up decision throughput.
- Default flow fallback avoids expensive matching computations when no custom flow applies.
- Frontend optimistic updates minimize perceived latency for decision operations.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Decision errors: Ensure the approver is the current pending approver for the expense and that the decision is either approved or rejected.
- No matching flow: Verify triggers (amount threshold and categories) align with the submitted expense; confirm a default flow exists.
- Parallel threshold not met: Confirm the configured percentage is achievable given the number of approvers at the level.
- Authorization failures: Confirm the user has the appropriate role to access pending approvals or manage flows.

Operational checks:
- Validate that only one default flow exists per company.
- Confirm that role-based approvers are active and assigned to the correct roles.
- Inspect approval chain entries for accurate statuses and levels.

**Section sources**
- [approvalEngineService.js:76-169](file://backend/services/approvalEngineService.js#L76-L169)
- [ApprovalFlow.js:88-97](file://backend/models/ApprovalFlow.js#L88-L97)
- [Expense.js:164-200](file://backend/models/Expense.js#L164-L200)

## Conclusion
The conditional approval system combines configurable triggers, rule-based routing, and flexible workflow definitions to deliver intelligent, scalable approval processes. By leveraging amount thresholds, category filters, and hybrid logic, organizations can tailor approval flows to diverse expense types and policies. Parallel thresholds and default inheritance simplify administration and ensure continuity. The frontend integration provides a seamless experience for managers to review and act on pending approvals.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Examples

- Expense type routing by category:
  - Configure a flow with category triggers for “Meals & Entertainment” and “Travel.”
  - Use parallel levels for higher-value categories requiring dual sign-off.

- Approval amount bands:
  - Define multiple flows with distinct amount thresholds to route small (<$50), medium ($50–$500), and large (> $500) expenses to different workflows.

- Category-specific workflows:
  - Create separate flows for “Equipment,” “Software,” and “Professional Services,” each with tailored approver roles and parallel thresholds.

- Regional approval requirements:
  - Use triggers to target flows for expenses in specific countries or currencies; combine with category rules to enforce policy exceptions.

- Rule testing and debugging:
  - Test hybrid rules by combining amount and category conditions; verify AND/OR logic outcomes.
  - Validate parallel thresholds by simulating partial approvals and confirming threshold calculations.
  - Maintain rule consistency by reviewing triggers and levels across flows and ensuring only one default per company remains active.

[No sources needed since this section provides general guidance]