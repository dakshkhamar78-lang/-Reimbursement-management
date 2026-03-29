# State Management with Zustand

<cite>
**Referenced Files in This Document**
- [index.js](file://frontend/src/store/index.js)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [useExpenseStore.js](file://frontend/src/store/useExpenseStore.js)
- [useApprovalStore.js](file://frontend/src/store/useApprovalStore.js)
- [useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
- [useCompanyStore.js](file://frontend/src/store/useCompanyStore.js)
- [useUserStore.js](file://frontend/src/store/useUserStore.js)
- [index.js](file://frontend/src/services/index.js)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
- [useExpenses.js](file://frontend/src/hooks/useExpenses.js)
- [useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [Login.jsx](file://frontend/src/pages/Auth/Login.jsx)
- [ApprovalBoard.jsx](file://frontend/src/pages/Approvals/ApprovalBoard.jsx)
- [AnalyticsOverview.jsx](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx)
- [App.jsx](file://frontend/src/App.jsx)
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
This document explains the Zustand-based state management system used in the frontend. It covers the store architecture with dedicated stores for authentication, expenses, approvals, analytics, company, and user data. It documents store initialization, state selectors, and action creators, and provides practical examples of store usage in components, subscription patterns, and strategies for state persistence. It also addresses store composition, middleware integration, debugging techniques, guidelines for adding new stores, managing side effects, and optimizing performance via selective subscriptions.

## Project Structure
The state management is organized around a small set of Zustand stores exported centrally for easy consumption across the application. Each store encapsulates a domain slice with actions that trigger asynchronous side effects via service modules. Hooks wrap the stores to expose a convenient API to React components.

```mermaid
graph TB
subgraph "Store Layer"
A["useAuthStore.js"]
B["useExpenseStore.js"]
C["useApprovalStore.js"]
D["useAnalyticsStore.js"]
E["useCompanyStore.js"]
F["useUserStore.js"]
G["index.js<br/>Central Export"]
end
subgraph "Services Layer"
S1["services/index.js<br/>auth/expense/approval/analytics/company/user"]
end
subgraph "Hooks Layer"
H1["hooks/useAuth.js"]
H2["hooks/useExpenses.js"]
H3["hooks/useAnalytics.js"]
end
subgraph "UI Layer"
P1["pages/Auth/Login.jsx"]
P2["pages/Approvals/ApprovalBoard.jsx"]
P3["pages/Analytics/AnalyticsOverview.jsx"]
APP["App.jsx"]
end
G --> A
G --> B
G --> C
G --> D
G --> E
G --> F
A --> S1
B --> S1
C --> S1
D --> S1
E --> S1
F --> S1
H1 --> A
H2 --> B
H3 --> D
P1 --> H1
P2 --> H1
P3 --> H3
APP --> A
```

**Diagram sources**
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useCompanyStore.js:1-86](file://frontend/src/store/useCompanyStore.js#L1-L86)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)

**Section sources**
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)

## Core Components
- Authentication Store: Manages user identity, company context, tokens, and authentication lifecycle. Exposes actions for login, signup, logout, profile updates, and fetching current user.
- Expense Store: Manages expense lists, current selection, filters, pagination, and CRUD operations with optimistic UI updates.
- Approval Store: Manages pending approvals, history, stats, approval flows, and decisions with optimistic removals.
- Analytics Store: Aggregates dashboard metrics, category breakdowns, trends, performance, and departmental data.
- Company Store: Manages company details, members, and invitations.
- User Store: Manages users, current selection, filters, pagination, and CRUD operations with optimistic updates.

Each store is initialized with the Zustand factory and exposes actions that orchestrate side effects via service modules. Hooks provide a concise interface to React components.

**Section sources**
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useCompanyStore.js:1-86](file://frontend/src/store/useCompanyStore.js#L1-L86)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)

## Architecture Overview
Zustand stores are thin wrappers around state and actions. Services encapsulate HTTP calls and local storage interactions. Hooks compose store state and actions into component-friendly APIs. Pages consume hooks to render UI and drive state transitions.

```mermaid
sequenceDiagram
participant Page as "Page Component"
participant Hook as "Custom Hook"
participant Store as "Zustand Store"
participant Service as "Service Module"
participant API as "Backend API"
Page->>Hook : Call action (e.g., login)
Hook->>Store : Dispatch action
Store->>Service : Invoke service method
Service->>API : HTTP request
API-->>Service : Response payload
Service-->>Store : Normalized data
Store-->>Hook : Updated state
Hook-->>Page : State + actions
Page->>Page : Re-render with new state
```

**Diagram sources**
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [index.js:1-37](file://frontend/src/services/index.js#L1-L37)
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)

## Detailed Component Analysis

### Authentication Store
- Initialization: Creates a store with user, company, token, authentication flags, loading, and error state.
- Actions:
  - login: Sets loading, performs auth login, persists tokens, sets user and flags, handles errors.
  - signup: Similar flow for new user registration.
  - logout: Clears persisted tokens and resets auth state.
  - fetchCurrentUser: Loads current user profile.
  - updateProfile: Updates profile and reflects in state.
  - clearError: Resets error state.
- Persistence: Tokens are persisted to and cleared from local storage during login/logout.

```mermaid
flowchart TD
Start(["login(credentials)"]) --> SetLoading["Set loading=true,<br/>clear error"]
SetLoading --> CallService["Call authService.login"]
CallService --> Success{"HTTP success?"}
Success --> |Yes| Persist["Persist tokens to localStorage"]
Persist --> UpdateState["Set user, token,<br/>isAuthenticated=false"]
UpdateState --> Done(["Return response"])
Success --> |No| HandleError["Set error,<br/>loading=false"]
HandleError --> ThrowErr(["Throw error"])
```

**Diagram sources**
- [useAuthStore.js:13-31](file://frontend/src/store/useAuthStore.js#L13-L31)
- [index.js:9-16](file://frontend/src/services/index.js#L9-L16)

**Section sources**
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [index.js:1-37](file://frontend/src/services/index.js#L1-L37)

### Expense Store
- Initialization: Holds expenses array, currentExpense, loading/error flags, pagination, and filters.
- Actions:
  - setFilters/resetFilters: Update filters and reset pagination.
  - fetchExpenses/fetchMyExpenses/fetchExpenseById: Load lists or single item.
  - createExpense/updateExpense/deleteExpense/uploadReceipt: CRUD plus receipt upload with optimistic updates.
  - clearCurrentExpense/clearError: Cleanups.
- Optimistic UI: Mutates state immediately after successful service calls to reduce perceived latency.

```mermaid
sequenceDiagram
participant Page as "ExpenseList Page"
participant Hook as "useExpenses"
participant Store as "useExpenseStore"
participant Service as "expenseService"
participant API as "Backend API"
Page->>Hook : fetchMyExpenses(params)
Hook->>Store : set({loading : true,error : null})
Store->>Service : getMyExpenses(params)
Service->>API : GET /expenses/my
API-->>Service : {expenses}
Service-->>Store : response
Store->>Store : set({expenses, loading : false})
Store-->>Hook : state
Hook-->>Page : expenses, loading=false
```

**Diagram sources**
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [useExpenseStore.js:71-87](file://frontend/src/store/useExpenseStore.js#L71-L87)
- [index.js:39-83](file://frontend/src/services/index.js#L39-L83)

**Section sources**
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [index.js:39-83](file://frontend/src/services/index.js#L39-L83)

### Approval Store
- Initialization: Holds pending approvals, history, stats, flows, loading/error flags.
- Actions:
  - fetchPendingApprovals/fetchApprovalHistory: Load lists.
  - makeDecision: Approve/reject with optimistic removal from pending list.
  - fetchApprovalStats/fetchApprovalFlows: Load metrics and flows.
  - createApprovalFlow/updateApprovalFlow/deleteApprovalFlow: Manage flows with optimistic updates/deletes.
- Optimistic UI: Removes items immediately upon successful decision or deletion.

```mermaid
sequenceDiagram
participant Page as "ApprovalBoard Page"
participant Hook as "useApprovals"
participant Store as "useApprovalStore"
participant Service as "approvalService"
participant API as "Backend API"
Page->>Hook : makeDecision(id, {decision, comments})
Hook->>Store : set({loading : true,error : null})
Store->>Service : decideOnApproval(id, decision, comments)
Service->>API : POST /approvals/{id}/decide
API-->>Service : {updated approval}
Service-->>Store : response
Store->>Store : remove from pending list (optimistic)
Store-->>Hook : state
Hook-->>Page : re-render with updated list
```

**Diagram sources**
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [useApprovalStore.js:50-69](file://frontend/src/store/useApprovalStore.js#L50-L69)
- [index.js:85-123](file://frontend/src/services/index.js#L85-L123)

**Section sources**
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [index.js:85-123](file://frontend/src/services/index.js#L85-L123)

### Analytics Store
- Initialization: Holds dashboard metrics, category breakdown, trends, performance, approval rates, recent expenses, department breakdown, loading/error flags, and lastFetched timestamp.
- Actions:
  - fetchDashboard/fetchFullReport/fetchCategoryBreakdown/fetchMonthlyTrends/fetchEmployeePerformance/fetchDepartmentBreakdown: Load various analytics slices.
  - clearAnalytics/clearError: Reset analytics and error state.
- Computed helpers exposed via hook: Growth rate calculation and top performers extraction.

```mermaid
flowchart TD
Start(["fetchFullReport(params)"]) --> SetLoading["Set loading=true,<br/>clear error"]
SetLoading --> CallService["Call analyticsService.getFullReport"]
CallService --> Success{"HTTP success?"}
Success --> |Yes| UpdateState["Set metrics,<br/>breakdowns, trends,<br/>performance, rates,<br/>recent, department,<br/>lastFetched"]
UpdateState --> Done(["Return response"])
Success --> |No| HandleError["Set error,<br/>loading=false"]
HandleError --> ThrowErr(["Throw error"])
```

**Diagram sources**
- [useAnalyticsStore.js:18-62](file://frontend/src/store/useAnalyticsStore.js#L18-L62)
- [index.js:125-150](file://frontend/src/services/index.js#L125-L150)

**Section sources**
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [index.js:125-150](file://frontend/src/services/index.js#L125-L150)

### Company Store
- Initialization: Holds company info, members, loading/error flags.
- Actions:
  - fetchCompany/updateCompany: Load/update company details.
  - fetchMembers: Load members list.
  - inviteMember: Invite a new member.
  - clearCompany/clearError: Cleanup.

**Section sources**
- [useCompanyStore.js:1-86](file://frontend/src/store/useCompanyStore.js#L1-L86)
- [index.js:152-177](file://frontend/src/services/index.js#L152-L177)

### User Store
- Initialization: Holds users list, current user, stats, filters, pagination, loading/error flags.
- Actions:
  - setFilters/resetFilters: Update filters and pagination.
  - fetchUsers/fetchUserById: Load users list or single user.
  - createUser/updateUser/deleteUser: CRUD with optimistic updates/deletes.
  - inviteUser: Invite a new user.
  - fetchUserStats: Load user statistics.
  - clearCurrentUser/clearError: Cleanup.

**Section sources**
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)

### Central Store Export
- The central export aggregates all stores for convenient imports across the app.

**Section sources**
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)

## Dependency Analysis
- Store-to-Service: Each store depends on a corresponding service module for side effects.
- Hook-to-Store: Custom hooks select state and actions from stores and expose them to components.
- Component-to-Hook: Pages consume hooks to subscribe to state and trigger actions.
- Router-to-Store: App routing uses authentication state to protect routes.

```mermaid
graph LR
subgraph "Components"
L["Login.jsx"]
AB["ApprovalBoard.jsx"]
AO["AnalyticsOverview.jsx"]
APP["App.jsx"]
end
subgraph "Hooks"
HA["useAuth.js"]
HE["useExpenses.js"]
HAQ["useAnalytics.js"]
end
subgraph "Stores"
SA["useAuthStore.js"]
SE["useExpenseStore.js"]
SC["useApprovalStore.js"]
SD["useAnalyticsStore.js"]
SG["useCompanyStore.js"]
SU["useUserStore.js"]
end
subgraph "Services"
SV["services/index.js"]
end
L --> HA
AB --> SA
AO --> SD
APP --> SA
HA --> SA
HE --> SE
HAQ --> SD
SA --> SV
SE --> SV
SC --> SV
SD --> SV
SG --> SV
SU --> SV
```

**Diagram sources**
- [Login.jsx:1-138](file://frontend/src/pages/Auth/Login.jsx#L1-L138)
- [ApprovalBoard.jsx:1-227](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L1-L227)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [useApprovalStore.js:1-174](file://frontend/src/store/useApprovalStore.js#L1-L174)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useCompanyStore.js:1-86](file://frontend/src/store/useCompanyStore.js#L1-L86)
- [useUserStore.js:1-189](file://frontend/src/store/useUserStore.js#L1-L189)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)

**Section sources**
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)
- [App.jsx:28-40](file://frontend/src/App.jsx#L28-L40)

## Performance Considerations
- Selective subscriptions: Prefer destructuring only the needed state from the store to minimize re-renders. For example, components should avoid subscribing to entire arrays when only counts or booleans are needed.
- Memoization: Use memoized computations in hooks to derive derived data (e.g., stats, top performers).
- Optimistic updates: Apply immediate UI changes after service calls to improve perceived performance; reconcile with server responses.
- Pagination and filtering: Keep filters and pagination in store to avoid unnecessary network requests and to support incremental loading.
- Avoid global subscriptions: Limit the number of components subscribed to large slices of state.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Error handling in stores: Actions set error messages and reset loading flags. Components should display these messages and retry actions.
- Token persistence: Ensure tokens are persisted on login and cleared on logout to maintain session state.
- Debugging tips:
  - Temporarily log store state in components to observe changes.
  - Use browser devtools to inspect store state and confirm actions are dispatched.
  - Verify service responses and error payloads to pinpoint failures.
- Common issues:
  - Empty lists after navigation: Confirm that pages call fetch actions on mount or when dependencies change.
  - Stale data after edits: Ensure optimistic updates are followed by refetches or targeted updates.

**Section sources**
- [useAuthStore.js:24-30](file://frontend/src/store/useAuthStore.js#L24-L30)
- [useExpenseStore.js:118-126](file://frontend/src/store/useExpenseStore.js#L118-L126)
- [useApprovalStore.js:54-60](file://frontend/src/store/useApprovalStore.js#L54-L60)
- [useAnalyticsStore.js:28-34](file://frontend/src/store/useAnalyticsStore.js#L28-L34)

## Conclusion
The Zustand-based state management cleanly separates concerns across domain-specific stores, with services encapsulating side effects and hooks providing ergonomic access for components. The system supports optimistic UI, selective subscriptions, and centralized exports for maintainability. Following the guidelines herein will help sustain performance, reliability, and developer productivity as the application evolves.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Examples of Store Usage in Components
- Authentication:
  - Login page uses the auth store to dispatch login, manage loading and error, and navigate on success.
  - Protected routes use authentication state to enforce access control.
- Approvals:
  - Approval board fetches pending approvals and makes decisions, leveraging optimistic removal.
- Analytics:
  - Analytics overview fetches a full report and renders summary cards and charts.

**Section sources**
- [Login.jsx:14-35](file://frontend/src/pages/Auth/Login.jsx#L14-L35)
- [App.jsx:28-40](file://frontend/src/App.jsx#L28-L40)
- [ApprovalBoard.jsx:19-35](file://frontend/src/pages/Approvals/ApprovalBoard.jsx#L19-L35)
- [AnalyticsOverview.jsx:17-19](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L17-L19)

### Subscription Patterns and State Selectors
- Subscribe to minimal state: Destructure only required fields from the store.
- Derive computed values in hooks: Memoize derived data to prevent recomputation.
- Batch updates: Group related state changes within a single action to reduce re-renders.

[No sources needed since this section provides general guidance]

### State Persistence Strategies
- Tokens: Persist authentication tokens on login and clear on logout.
- Local caching: Consider persisting frequently accessed lists or filters if appropriate for UX.
- Hydration: On app boot, hydrate state from persisted values (e.g., token) and fetch current user if present.

**Section sources**
- [useAuthStore.js:7-8](file://frontend/src/store/useAuthStore.js#L7-L8)
- [index.js:11-21](file://frontend/src/services/index.js#L11-L21)

### Guidelines for Adding New Stores
- Define domain scope: Keep stores focused on a single responsibility.
- Encapsulate side effects: Place all HTTP calls and persistence inside service modules.
- Expose actions: Provide async actions that set loading/error and update state.
- Create a hook: Wrap the store to expose a simple API to components.
- Export centrally: Add the new store to the central export for discoverability.

**Section sources**
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [index.js:1-178](file://frontend/src/services/index.js#L1-L178)

### Managing Side Effects
- Keep actions pure except for dispatches: Perform I/O via services and update state based on responses.
- Handle errors gracefully: Set error state and surface messages to users.
- Use optimistic updates: Improve responsiveness by updating state immediately, then reconcile.

**Section sources**
- [useExpenseStore.js:107-126](file://frontend/src/store/useExpenseStore.js#L107-L126)
- [useApprovalStore.js:50-69](file://frontend/src/store/useApprovalStore.js#L50-L69)

### Middleware Integration
- Logging: Add middleware to log actions and state changes for debugging.
- Persistence: Integrate middleware to persist state to localStorage or IndexedDB.
- DevTools: Use Zustand’s devtools integration to inspect state and time-travel.

[No sources needed since this section provides general guidance]