# Analytics & Reporting

<cite>
**Referenced Files in This Document**
- [backend/controllers/analyticsController.js](file://backend/controllers/analyticsController.js)
- [backend/services/analyticsService.js](file://backend/services/analyticsService.js)
- [backend/models/ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [backend/models/UserPerformance.js](file://backend/models/UserPerformance.js)
- [backend/routes/analytics.js](file://backend/routes/analytics.js)
- [backend/config/constants.js](file://backend/config/constants.js)
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx)
- [frontend/src/pages/Analytics/Overview.jsx](file://frontend/src/pages/Analytics/Overview.jsx)
- [frontend/src/hooks/useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [frontend/src/store/useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
- [frontend/src/services/analyticsService.js](file://frontend/src/services/analyticsService.js)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/package.json](file://frontend/package.json)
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
This document explains the analytics and reporting system for real-time metrics, 3D visualizations, and performance insights. It covers dashboard implementation, expense category breakdown, monthly trend analysis, and employee performance metrics. It documents analytics data calculation, aggregation pipelines, real-time update strategies, practical examples for custom reports, interpretation guidance, exportable insights, performance considerations for large datasets, visualization optimization, dashboard customization, and extension points for adding new metrics.

## Project Structure
The analytics system spans backend REST endpoints and MongoDB aggregation pipelines, plus a frontend dashboard with reactive stores and lightweight 3D visualization dependencies.

```mermaid
graph TB
subgraph "Frontend"
FE_App["App.jsx<br/>Routing"]
FE_Hook["useAnalytics.js<br/>Computed helpers"]
FE_Store["useAnalyticsStore.js<br/>State + actions"]
FE_Svc["analyticsService.js<br/>HTTP client"]
FE_Page["AnalyticsOverview.jsx<br/>Dashboard UI"]
end
subgraph "Backend"
BE_Route["routes/analytics.js<br/>Auth + routes"]
BE_Ctrl["controllers/analyticsController.js<br/>Handlers"]
BE_Svc["services/analyticsService.js<br/>Aggregations"]
BE_Models["models/*.js<br/>ExpenseAnalytics, UserPerformance"]
BE_Consts["config/constants.js<br/>Enums"]
end
FE_App --> FE_Page
FE_Page --> FE_Hook
FE_Hook --> FE_Store
FE_Store --> FE_Svc
FE_Svc --> BE_Route
BE_Route --> BE_Ctrl
BE_Ctrl --> BE_Svc
BE_Svc --> BE_Models
BE_Ctrl --> BE_Consts
```

**Diagram sources**
- [frontend/src/App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [frontend/src/hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [frontend/src/store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [frontend/src/services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [backend/routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [backend/controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [backend/services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [backend/models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [backend/models/UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [frontend/src/App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [backend/routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)

## Core Components
- Backend REST endpoints expose analytics APIs protected by authentication and role checks.
- Aggregation pipelines compute dashboard metrics, category breakdowns, monthly trends, employee performance, approval rates, recent expenses, and average approval time.
- Frontend integrates a Zustand store, a service layer, and a dashboard page to render charts and summaries.
- Optional 3D visualization dependencies are present for future Three.js integrations.

Key capabilities:
- Real-time dashboard metrics with totals, counts, and approval rates.
- Category breakdown with percentages computed on the frontend.
- Monthly spending trends aggregated by year/month.
- Employee performance leaderboard with top spenders and averages.
- Department-wise breakdown for cost centers.
- Average approval time computation from timestamps.
- Full report composition via parallel endpoint calls.

**Section sources**
- [backend/controllers/analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)
- [backend/services/analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [frontend/src/store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)

## Architecture Overview
The analytics pipeline follows a clean separation of concerns:
- Controllers translate HTTP requests into service calls and handle query parameters and defaults.
- Services encapsulate MongoDB aggregation logic and data shaping.
- Models define schemas for precomputed analytics and user performance snapshots.
- Frontend composes multiple endpoints into a unified dashboard view.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant FE_Page as "AnalyticsOverview.jsx"
participant FE_Store as "useAnalyticsStore.js"
participant FE_Svc as "analyticsService.js"
participant BE_Route as "routes/analytics.js"
participant BE_Ctrl as "analyticsController.js"
participant BE_Svc as "analyticsService.js"
participant BE_DB as "MongoDB"
Browser->>FE_Page : Mount page
FE_Page->>FE_Store : fetchFullReport({months})
FE_Store->>FE_Svc : getFullReport(params)
FE_Svc->>BE_Route : GET /analytics/full-report
BE_Route->>BE_Ctrl : getFullReport()
BE_Ctrl->>BE_Svc : getDashboardMetrics(), getCategoryBreakdown(), getMonthlyTrends(), getEmployeePerformance(), getApprovalRateTrends(), getRecentExpenses(), getAverageApprovalTime()
BE_Svc->>BE_DB : Aggregate queries
BE_DB-->>BE_Svc : Aggregated results
BE_Svc-->>BE_Ctrl : Combined metrics
BE_Ctrl-->>FE_Svc : JSON payload
FE_Svc-->>FE_Store : Response
FE_Store-->>FE_Page : Update state
FE_Page-->>Browser : Render charts and cards
```

**Diagram sources**
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:17-19](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L17-L19)
- [frontend/src/store/useAnalyticsStore.js:37-62](file://frontend/src/store/useAnalyticsStore.js#L37-L62)
- [frontend/src/services/analyticsService.js:14-16](file://frontend/src/services/analyticsService.js#L14-L16)
- [backend/routes/analytics.js:18](file://backend/routes/analytics.js#L18)
- [backend/controllers/analyticsController.js:169-220](file://backend/controllers/analyticsController.js#L169-L220)
- [backend/services/analyticsService.js:7-247](file://backend/services/analyticsService.js#L7-L247)

## Detailed Component Analysis

### Backend Controllers
Controllers orchestrate analytics endpoints, parse query parameters, and enforce role-based access. They delegate computations to the analytics service and return structured JSON responses.

Highlights:
- Dashboard metrics with optional date range.
- Category breakdown over a rolling window.
- Monthly trends with configurable month count.
- Employee performance leaderboard with limits.
- Approval rate trends and recent expenses.
- Average approval time over a sliding window.
- Full report combining multiple datasets.
- Department-wise breakdown leveraging user and expense collections.

**Section sources**
- [backend/controllers/analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)

### Analytics Service (Aggregations)
The service performs MongoDB aggregations for:
- Dashboard metrics: grouped counts and totals by status.
- Category breakdown: sums and averages per category with sorting.
- Monthly trends: grouping by year/month with totals and averages.
- Employee performance: joined user data, grouped by user with derived statistics.
- Approval rate trends: counts per status per month.
- Recent expenses: latest items with user population.
- Average approval time: difference between timestamps.

These pipelines are optimized with indexes and projections to minimize collection scans.

**Section sources**
- [backend/services/analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)

### Precomputed Analytics Models
Two models support analytics:
- ExpenseAnalytics: daily rollups by category, status, and department with compound indexes for efficient date-range queries.
- UserPerformance: monthly performance snapshots per user with indexes for fast lookups and aggregation from expenses.

These models enable faster retrieval and historical trend analysis.

**Section sources**
- [backend/models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [backend/models/UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)

### Frontend Dashboard Implementation
The frontend dashboard:
- Uses a Zustand store to manage analytics state and actions.
- Provides computed helpers for growth rate and top performers.
- Renders summary cards, category bars, monthly trend bars, leaderboards, and department lists.
- Integrates with routing to restrict access to admins/managers.

```mermaid
flowchart TD
Start(["Mount AnalyticsOverview"]) --> Fetch["fetchFullReport(months)"]
Fetch --> Store["useAnalyticsStore: set loading + clear errors"]
Store --> Parallel["Parallelize endpoints:<br/>dashboard, categories, trends,<br/>employees, approval rates, recent, approval time"]
Parallel --> Update["Set state: metrics, charts, lists"]
Update --> Render["Render summary cards + charts"]
Render --> End(["UI Ready"])
```

**Diagram sources**
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:17-19](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L17-L19)
- [frontend/src/store/useAnalyticsStore.js:37-62](file://frontend/src/store/useAnalyticsStore.js#L37-L62)
- [frontend/src/hooks/useAnalytics.js:27-40](file://frontend/src/hooks/useAnalytics.js#L27-L40)

**Section sources**
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [frontend/src/hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [frontend/src/store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)

### 3D Visualizations and Three.js Integration
The frontend includes Three.js and related packages, indicating potential for immersive analytics. While the current dashboard focuses on bar charts and leaderboards, the presence of dependencies enables future enhancements such as interactive 3D dashboards, animated trend visualizations, or spatial analytics views.

- Dependencies: three, @react-three/fiber, @react-three/drei.
- Current placeholder for “Monthly Trends” indicates a future Three.js integration point.

**Section sources**
- [frontend/package.json:11-27](file://frontend/package.json#L11-L27)
- [frontend/src/pages/Analytics/Overview.jsx:31-36](file://frontend/src/pages/Analytics/Overview.jsx#L31-L36)

## Dependency Analysis
- Authentication and authorization: routes are protected and restricted to admin/manager roles.
- Data model dependencies: controllers depend on services; services depend on models and constants.
- Frontend dependencies: dashboard page depends on the analytics store and service layer; the store depends on the HTTP client.

```mermaid
graph LR
FE_Page["AnalyticsOverview.jsx"] --> FE_Store["useAnalyticsStore.js"]
FE_Store --> FE_Svc["analyticsService.js"]
FE_Svc --> BE_Route["routes/analytics.js"]
BE_Route --> BE_Ctrl["controllers/analyticsController.js"]
BE_Ctrl --> BE_Svc["services/analyticsService.js"]
BE_Svc --> BE_Models["models/*.js"]
BE_Ctrl --> BE_Consts["config/constants.js"]
```

**Diagram sources**
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [frontend/src/store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [frontend/src/services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [backend/routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [backend/controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [backend/services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [backend/models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [backend/config/constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [backend/routes/analytics.js:7-19](file://backend/routes/analytics.js#L7-L19)
- [backend/controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)

## Performance Considerations
- Aggregation efficiency: Use indexes on frequently queried fields (companyId, date, status, user references).
- Projection minimization: Limit returned fields to reduce payload sizes.
- Pagination and slicing: Frontend slices arrays (e.g., top 5) to reduce rendering overhead.
- Parallel fetching: The full report aggregates multiple endpoints concurrently to cut latency.
- Precomputed models: ExpenseAnalytics and UserPerformance schemas support fast rollups and monthly snapshots.
- Frontend memoization: Computed helpers avoid unnecessary recalculations.

Practical tips:
- Add compound indexes for date ranges and filters.
- Cache slow-running aggregations behind configurable TTLs.
- Virtualize long lists (top spenders, recent expenses).
- Debounce date range picker updates to avoid excessive re-fetches.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- Unauthorized access: Ensure the route guards and role checks are satisfied.
- Empty or stale data: Verify date range parameters and confirm backend aggregation results.
- Slow chart rendering: Confirm frontend slicing and avoid rendering unbounded lists.
- Missing department data: Check user department fields and ensure population in queries.

Operational checks:
- Confirm controller handlers are invoked with correct query parameters.
- Inspect service aggregation stages for match/group/sort correctness.
- Validate frontend store actions and error handling paths.

**Section sources**
- [backend/routes/analytics.js:7-19](file://backend/routes/analytics.js#L7-L19)
- [frontend/src/store/useAnalyticsStore.js:18-35](file://frontend/src/store/useAnalyticsStore.js#L18-L35)
- [frontend/src/pages/Analytics/AnalyticsOverview.jsx:21-30](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L21-L30)

## Conclusion
The analytics system combines robust backend aggregations with a responsive frontend dashboard. It supports real-time metrics, category and department breakdowns, monthly trends, and employee performance insights. With precomputed models and parallelized fetching, it scales to larger datasets. The presence of Three.js dependencies opens avenues for immersive 3D visualizations. Extensibility is straightforward: add new metrics via aggregation pipelines, extend models for precomputation, and integrate new charts in the dashboard.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference Summary
Endpoints exposed by the analytics module:
- GET /analytics/dashboard
- GET /analytics/expenses/categories
- GET /analytics/expenses/trends
- GET /analytics/employees/performance
- GET /analytics/approval-rates
- GET /analytics/recent-expenses
- GET /analytics/approval-time
- GET /analytics/full-report (admin)
- GET /analytics/departments (admin)

Access control:
- Most endpoints require authentication and admin/manager roles.
- Some endpoints are restricted to admin.

**Section sources**
- [backend/routes/analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [backend/controllers/analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)

### Practical Examples

- Creating a custom report:
  - Combine multiple endpoints (dashboard, categories, trends, employees, approval rates, recent, approval time) using the full report endpoint.
  - Adjust date ranges and month windows via query parameters.

- Interpreting analytics data:
  - Approval rate: percentage of approved vs total expenses.
  - Category breakdown: prioritize high-spending categories for budget controls.
  - Monthly trends: detect seasonal spikes or dips.
  - Employee performance: identify top spenders and outliers for policy review.
  - Department breakdown: allocate budgets and identify cost centers.

- Exporting insights:
  - Serialize store state after fetchFullReport.
  - Transform arrays to CSV or JSON for external tools.
  - Paginate and filter lists before export.

[No sources needed since this section provides general guidance]

### Extending Analytics Capabilities
- New metrics:
  - Define aggregation stages in the analytics service.
  - Add new controller endpoints and routes.
  - Extend the frontend store and page to render new charts.

- Adding new precomputed models:
  - Design schemas with appropriate indexes.
  - Implement static aggregation helpers mirroring existing patterns.

- Enhancing 3D visualizations:
  - Integrate Three.js scenes for interactive trend plots.
  - Use @react-three/fiber and @react-three/drei for declarative 3D rendering.
  - Visualize hierarchical category data or temporal flows.

[No sources needed since this section provides general guidance]