# Dashboard Metrics & KPIs

<cite>
**Referenced Files in This Document**
- [analyticsController.js](file://backend/controllers/analyticsController.js)
- [analyticsService.js](file://backend/services/analyticsService.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [Expense.js](file://backend/models/Expense.js)
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [constants.js](file://backend/config/constants.js)
- [analytics.js](file://backend/routes/analytics.js)
- [auth.js](file://backend/middleware/auth.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
- [useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
- [analyticsService.js](file://frontend/src/services/analyticsService.js)
- [api.js](file://frontend/src/services/api.js)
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
This document explains the dashboard metrics and key performance indicators (KPIs) system for the Reimbursement Management platform. It covers how total expenses, approved/rejected/pending counts, and overall company spending trends are computed, the data aggregation pipeline, metric computation algorithms, and real-time update considerations. It also provides practical guidance for configuring dashboard widgets, customizing metric displays, interpreting KPI values, optimizing performance, and extending the system with custom metrics and alerts.

## Project Structure
The dashboard KPI system spans backend analytics controllers and services, MongoDB models, and frontend components and stores. The backend exposes REST endpoints secured by authentication and authorization middleware, while the frontend consumes these endpoints via a typed analytics service and manages state with a Zustand store.

```mermaid
graph TB
subgraph "Frontend"
AD["AdminDashboard.jsx"]
SC["StatsCard.jsx"]
UA["useAnalytics.js"]
UAS["useAnalyticsStore.js"]
FAS["analyticsService.js (frontend)"]
API["api.js"]
end
subgraph "Backend"
AC["analyticsController.js"]
AS["analyticsService.js"]
AR["routes/analytics.js"]
AUTH["auth.js"]
EH["errorHandler.js"]
EA["ExpenseAnalytics.js"]
E["Expense.js"]
UP["UserPerformance.js"]
C["constants.js"]
end
AD --> UA
UA --> UAS
UAS --> FAS
FAS --> API
API --> AR
AR --> AC
AC --> AS
AS --> E
AS --> UP
AS --> EA
AC --> AUTH
AC --> EH
AS --> C
```

**Diagram sources**
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Core Components
- Backend analytics controller: orchestrates endpoint requests, validates date ranges, and delegates to analytics service. It supports dashboard metrics, category breakdowns, monthly trends, employee performance, approval rates, recent expenses, average approval time, and department breakdowns.
- Analytics service: performs aggregations on the Expense model and related collections, computes KPIs, and returns normalized datasets.
- Models: Expense, UserPerformance, and ExpenseAnalytics define schemas and indexes for efficient querying and aggregation.
- Frontend dashboard: renders KPI cards, loads data via analytics store, and exposes computed helpers like growth rate and top performers.
- Routing and middleware: enforce authentication and authorization for analytics endpoints.

Key KPIs computed:
- Total expenses and total count within a period
- Approved, rejected, and pending counts and amounts
- Approval rate percentage
- Monthly spending trends (totals, counts, averages)
- Category breakdowns (totals, counts, averages)
- Employee performance leaderboard (top spenders)
- Average approval time for recently approved expenses
- Department-wise breakdown (totals, counts, averages)

**Section sources**
- [analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)
- [analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)
- [Expense.js:46-212](file://backend/models/Expense.js#L46-L212)
- [UserPerformance.js:3-167](file://backend/models/UserPerformance.js#L3-L167)
- [ExpenseAnalytics.js:3-112](file://backend/models/ExpenseAnalytics.js#L3-L112)
- [AdminDashboard.jsx:29-56](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L29-L56)
- [StatsCard.jsx:4-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L4-L56)
- [useAnalyticsStore.js:4-151](file://frontend/src/store/useAnalyticsStore.js#L4-L151)

## Architecture Overview
The dashboard KPI pipeline follows a clear separation of concerns:
- Frontend triggers analytics fetches via a typed service.
- The frontend store coordinates loading, error handling, and state updates.
- Backend routes validate authentication and roles, then call controllers.
- Controllers parse query parameters, default date ranges, and call analytics service.
- Analytics service executes MongoDB aggregations and computations.
- Results are returned to the frontend for rendering.

```mermaid
sequenceDiagram
participant UI as "AdminDashboard.jsx"
participant Hook as "useAnalytics.js"
participant Store as "useAnalyticsStore.js"
participant FE as "analyticsService.js (frontend)"
participant AX as "api.js"
participant RT as "routes/analytics.js"
participant CT as "analyticsController.js"
participant SV as "analyticsService.js"
participant MD as "MongoDB Models"
UI->>Hook : "useAnalytics()"
Hook->>Store : "fetchDashboard(params)"
Store->>FE : "getDashboard(params)"
FE->>AX : "GET /api/analytics/dashboard"
AX->>RT : "Express route"
RT->>CT : "authorize + protect"
CT->>SV : "getDashboardMetrics(companyId, start, end)"
SV->>MD : "Expense.aggregate(...)"
MD-->>SV : "Aggregation results"
SV-->>CT : "Normalized metrics"
CT-->>AX : "JSON response"
AX-->>FE : "Response"
FE-->>Store : "Dispatch success"
Store-->>UI : "Update state"
UI-->>UI : "Render StatsCard components"
```

**Diagram sources**
- [AdminDashboard.jsx:13-27](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L13-L27)
- [useAnalytics.js:7-67](file://frontend/src/hooks/useAnalytics.js#L7-L67)
- [useAnalyticsStore.js:18-35](file://frontend/src/store/useAnalyticsStore.js#L18-L35)
- [analyticsService.js:7-9](file://frontend/src/services/analyticsService.js#L7-L9)
- [api.js:14-52](file://frontend/src/services/api.js#L14-L52)
- [analytics.js:11-11](file://backend/routes/analytics.js#L11-L11)
- [analyticsController.js:9-36](file://backend/controllers/analyticsController.js#L9-L36)
- [analyticsService.js:7-47](file://backend/services/analyticsService.js#L7-L47)
- [Expense.js:46-212](file://backend/models/Expense.js#L46-L212)

## Detailed Component Analysis

### Backend Analytics Controller
Responsibilities:
- Expose endpoints for dashboard metrics, category breakdowns, monthly trends, employee performance, approval rate trends, recent expenses, average approval time, and department breakdowns.
- Parse and default date parameters; compute sensible ranges when not provided.
- Enforce role-based access (admin/manager) for sensitive endpoints.

Important behaviors:
- Dashboard endpoint defaults to a 30-day window if no dates are provided.
- Full report endpoint concurrently fetches multiple analytics slices using Promise.all.

**Section sources**
- [analyticsController.js:9-36](file://backend/controllers/analyticsController.js#L9-L36)
- [analyticsController.js:41-62](file://backend/controllers/analyticsController.js#L41-L62)
- [analyticsController.js:67-83](file://backend/controllers/analyticsController.js#L67-L83)
- [analyticsController.js:88-104](file://backend/controllers/analyticsController.js#L88-L104)
- [analyticsController.js:109-125](file://backend/controllers/analyticsController.js#L109-L125)
- [analyticsController.js:130-146](file://backend/controllers/analyticsController.js#L130-L146)
- [analyticsController.js:151-167](file://backend/controllers/analyticsController.js#L151-L167)
- [analyticsController.js:172-220](file://backend/controllers/analyticsController.js#L172-L220)
- [analyticsController.js:225-281](file://backend/controllers/analyticsController.js#L225-L281)

### Analytics Service (Metric Computation)
Core computations:
- Dashboard metrics: group by status, sum totals and counts, derive approval rate.
- Category breakdown: group by category, compute total, count, and average; percentage computed on the frontend.
- Monthly trends: group by year/month, compute totals, counts, and averages.
- Employee performance: join with users, group by user, compute totals and averages.
- Approval rate trends: compute approved/rejected per month; derive approval rate.
- Average approval time: filter approved expenses in a rolling window, compute mean approval duration in hours.
- Department breakdown: join expenses with users’ departments, aggregate totals and counts.

Indexes and performance:
- Expense model defines compound indexes for efficient filtering by company, status, and date.
- ExpenseAnalytics model includes indexes and static aggregation helpers for daily rollups.

**Section sources**
- [analyticsService.js:7-47](file://backend/services/analyticsService.js#L7-L47)
- [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)
- [analyticsService.js:200-217](file://backend/services/analyticsService.js#L200-L217)
- [analyticsService.js:219-247](file://backend/services/analyticsService.js#L219-L247)
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [ExpenseAnalytics.js:61-107](file://backend/models/ExpenseAnalytics.js#L61-L107)

### Frontend Dashboard and Widgets
Admin dashboard:
- Loads dashboard metrics and pending approvals on mount.
- Renders four primary stats cards: total expenses, pending approvals, approval rate, and employee count.

Stats card component:
- Accepts title, value, change percentage, icon, color, and loading state.
- Displays loading spinner when indicated.

Analytics store and hook:
- Centralized state for all analytics slices.
- Provides computed helpers: growth rate from monthly trends and top performers selection.

**Section sources**
- [AdminDashboard.jsx:13-27](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L13-L27)
- [AdminDashboard.jsx:29-56](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L29-L56)
- [StatsCard.jsx:4-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L4-L56)
- [useAnalyticsStore.js:18-62](file://frontend/src/store/useAnalyticsStore.js#L18-L62)
- [useAnalyticsStore.js:82-98](file://frontend/src/store/useAnalyticsStore.js#L82-L98)
- [useAnalyticsStore.js:100-116](file://frontend/src/store/useAnalyticsStore.js#L100-L116)
- [useAnalyticsStore.js:118-134](file://frontend/src/store/useAnalyticsStore.js#L118-L134)
- [useAnalytics.js:27-40](file://frontend/src/hooks/useAnalytics.js#L27-L40)

### Data Aggregation Algorithms
Total expenses and counts:
- Aggregate expenses grouped by status, sum amounts and counts, then derive totals and approval rate.

Monthly trends:
- Group by year and month, compute total, count, and average; sort chronologically.

Category breakdown:
- Group by category, compute total, count, and average; percentage derived on the client.

Approval rate trends:
- For each month, compute approved and rejected counts, then calculate approval rate.

Average approval time:
- Filter approved expenses within a rolling window, compute approval durations in hours, and average.

Department breakdown:
- Join expenses with users’ departments, aggregate totals and counts, and compute averages.

**Section sources**
- [analyticsService.js:13-22](file://backend/services/analyticsService.js#L13-L22)
- [analyticsService.js:83-102](file://backend/services/analyticsService.js#L83-L102)
- [analyticsService.js:51-67](file://backend/services/analyticsService.js#L51-L67)
- [analyticsService.js:165-188](file://backend/services/analyticsService.js#L165-L188)
- [analyticsService.js:224-241](file://backend/services/analyticsService.js#L224-L241)
- [analyticsController.js:246-269](file://backend/controllers/analyticsController.js#L246-L269)

### Real-Time Updates and Responsiveness
- The current implementation fetches data on mount and does not implement automatic refresh. To enable near-real-time updates:
  - Introduce periodic polling (e.g., every 5–15 minutes) for high-priority metrics.
  - Use WebSocket connections for live streams of new expenses and approval decisions.
  - Debounce rapid parameter changes (date range sliders) to avoid excessive requests.
  - Implement optimistic UI updates with fallbacks for transient failures.

[No sources needed since this section provides general guidance]

### Practical Examples: Configuring Widgets and Interpreting KPIs
- Configure a widget for total expenses:
  - Source: dashboard metrics endpoint.
  - Display: formatted currency value; optional trend arrow based on approval rate.
- Configure a widget for pending approvals:
  - Source: pending approvals list from the approvals module.
  - Display: simple numeric badge; link to approvals board.
- Configure a widget for approval rate:
  - Source: dashboard metrics endpoint.
  - Display: percentage with positive/negative indicator against prior period.
- Customize metric displays:
  - Use StatsCard props: title, value, change, icon, color.
  - Apply thresholds (e.g., warning when approval rate drops below 80%).

Interpretation tips:
- Approval rate: indicates efficiency of the approval workflow; sustained low values may signal bottlenecks.
- Monthly trends: rising totals may reflect growth or policy changes; investigate outliers.
- Category breakdown: helps identify cost centers and potential policy adjustments.
- Employee performance: highlights top spenders and compliance; consider individual thresholds.

**Section sources**
- [AdminDashboard.jsx:29-56](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L29-L56)
- [StatsCard.jsx:4-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L4-L56)
- [useAnalytics.js:27-40](file://frontend/src/hooks/useAnalytics.js#L27-L40)

### Extending Capabilities: Custom Metrics and Alerts
- Add new KPIs:
  - Define aggregation logic in analytics service (e.g., average time-to-paid, compliance score).
  - Expose a new endpoint in the controller and routes.
  - Render results in a new StatsCard or chart component.
- Alert system:
  - Threshold-based alerts: compare computed KPIs to configured thresholds and surface notifications.
  - Webhooks: emit events to external systems for downstream actions.
  - Scheduled reports: generate and email periodic summaries.

[No sources needed since this section provides general guidance]

## Dependency Analysis
The system exhibits clean separation of concerns with explicit dependencies:
- Frontend depends on analytics service and store for data orchestration.
- Backend routes depend on controllers, which depend on analytics service.
- Analytics service depends on models and constants for schema and enums.
- Middleware enforces auth and authorization across analytics routes.

```mermaid
graph LR
FAD["AdminDashboard.jsx"] --> FUAS["useAnalyticsStore.js"]
FUAS --> FAS["analyticsService.js (frontend)"]
FAS --> FA["api.js"]
AR["routes/analytics.js"] --> AC["analyticsController.js"]
AC --> AS["analyticsService.js"]
AS --> E["Expense.js"]
AS --> UP["UserPerformance.js"]
AS --> EA["ExpenseAnalytics.js"]
AS --> C["constants.js"]
AC --> AUTH["auth.js"]
AC --> EH["errorHandler.js"]
```

**Diagram sources**
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)

**Section sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Performance Considerations
- Database indexing:
  - Expense model includes compound indexes for company, status, and creation date to accelerate filtering and sorting.
  - Consider adding indexes for category and date ranges for category breakdowns and trends.
- Aggregation efficiency:
  - Prefer $match early in aggregation pipelines to reduce document scanning.
  - Use $project and $unset minimally; compute percentages on the frontend to reduce backend overhead.
- Query parameter defaults:
  - Controllers default date ranges to reasonable windows to prevent unbounded scans.
- Frontend caching:
  - Cache recent results keyed by parameters; invalidate on parameter changes or periodic intervals.
  - Debounce rapid parameter changes to avoid thrashing.
- Concurrency:
  - Use Promise.all for fetching multiple slices in a single page load (as seen in the full report endpoint).
- Pagination:
  - For large lists (e.g., recent expenses), implement pagination to limit payload sizes.

**Section sources**
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [analyticsController.js:172-220](file://backend/controllers/analyticsController.js#L172-L220)
- [useAnalyticsStore.js:37-62](file://frontend/src/store/useAnalyticsStore.js#L37-L62)

## Troubleshooting Guide
Common issues and resolutions:
- Authentication/authorization failures:
  - Ensure a valid Bearer token is present; verify user role meets endpoint requirements.
- Parameter validation:
  - Confirm date parameters are valid; controllers default to safe ranges when missing.
- Network connectivity:
  - Frontend logs detailed errors for network failures; verify backend is reachable.
- Backend errors:
  - Error handler normalizes various Mongoose and JWT errors; inspect server logs for stack traces in development.

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [errorHandler.js:2-43](file://backend/middleware/errorHandler.js#L2-L43)
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)

## Conclusion
The dashboard KPI system integrates robust backend analytics with a responsive frontend. It computes essential metrics like total expenses, approval rates, and spending trends, and provides a foundation for customization and extension. By leveraging existing indexes, aggregations, and store patterns, teams can add new KPIs, implement real-time updates, and build alerting mechanisms to drive operational insights.

## Appendices

### Endpoint Reference
- GET /api/analytics/dashboard
  - Purpose: Dashboard overview metrics for a date range.
  - Query: startDate, endDate (optional; defaults to last 30 days).
  - Response: totalExpenses, totalCount, approved/rejected/pending counts and amounts, approvalRate, period.
- GET /api/analytics/expenses/categories
  - Purpose: Category breakdown for a date range.
  - Query: startDate, endDate (defaults to last 6 months).
  - Response: Array of category items with totals, counts, averages, and placeholder percentages.
- GET /api/analytics/expenses/trends
  - Purpose: Monthly spending trends.
  - Query: months (default 6).
  - Response: Array of monthly items with totals, counts, averages.
- GET /api/analytics/employees/performance
  - Purpose: Top employee spenders (approved only).
  - Query: limit (default 10).
  - Response: Leaderboard items with totals and averages.
- GET /api/analytics/approval-rates
  - Purpose: Monthly approval rate trends.
  - Query: months (default 6).
  - Response: Monthly approval statistics with computed approvalRate.
- GET /api/analytics/recent-expenses
  - Purpose: Recent expense submissions.
  - Query: limit (default 10).
  - Response: Recent expense records with user info.
- GET /api/analytics/approval-time
  - Purpose: Average approval time for recent approved expenses.
  - Query: days (default 30).
  - Response: averageHours and count.
- GET /api/analytics/full-report
  - Purpose: Comprehensive report combining multiple slices.
  - Query: startDate, endDate, months (default 6).
  - Response: overview, categories, trends, employees, approvalRates, recent, approvalTime.
- GET /api/analytics/departments
  - Purpose: Department-wise breakdown (admin-only).
  - Query: startDate, endDate (defaults to last 3 months).
  - Response: Department statistics including totals, counts, averages.

**Section sources**
- [analyticsController.js:9-36](file://backend/controllers/analyticsController.js#L9-L36)
- [analyticsController.js:41-62](file://backend/controllers/analyticsController.js#L41-L62)
- [analyticsController.js:67-83](file://backend/controllers/analyticsController.js#L67-L83)
- [analyticsController.js:88-104](file://backend/controllers/analyticsController.js#L88-L104)
- [analyticsController.js:109-125](file://backend/controllers/analyticsController.js#L109-L125)
- [analyticsController.js:130-146](file://backend/controllers/analyticsController.js#L130-L146)
- [analyticsController.js:151-167](file://backend/controllers/analyticsController.js#L151-L167)
- [analyticsController.js:172-220](file://backend/controllers/analyticsController.js#L172-L220)
- [analyticsController.js:225-281](file://backend/controllers/analyticsController.js#L225-L281)

### Data Model Relationships
```mermaid
erDiagram
EXPENSE {
ObjectId _id PK
ObjectId userId FK
ObjectId companyId FK
Number amount
String category
String status
Date createdAt
Date updatedAt
}
USER {
ObjectId _id PK
ObjectId companyId FK
String firstName
String lastName
String email
}
USER_PERFORMANCE {
ObjectId _id PK
ObjectId companyId FK
ObjectId userId FK
Date month
Number totalSubmitted
Number totalApproved
Number totalRejected
Number totalPending
Number totalAmount
Number approvedAmount
Number averageApprovalTime
Number complianceScore
}
EXPENSE_ANALYTICS {
ObjectId _id PK
ObjectId companyId FK
Date date
Number totalAmount
Number totalExpenses
JSON byCategory
JSON byStatus
JSON byDepartment
}
EXPENSE }o--|| USER : "submitted_by"
EXPENSE }o--|| USER_PERFORMANCE : "tracked_in"
EXPENSE }o--|| EXPENSE_ANALYTICS : "aggregated_to"
```

**Diagram sources**
- [Expense.js:46-212](file://backend/models/Expense.js#L46-L212)
- [UserPerformance.js:3-167](file://backend/models/UserPerformance.js#L3-L167)
- [ExpenseAnalytics.js:3-112](file://backend/models/ExpenseAnalytics.js#L3-L112)