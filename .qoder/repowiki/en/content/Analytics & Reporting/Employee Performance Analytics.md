# Employee Performance Analytics

<cite>
**Referenced Files in This Document**
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [analyticsController.js](file://backend/controllers/analyticsController.js)
- [analyticsService.js](file://backend/services/analyticsService.js)
- [analytics.js](file://backend/routes/analytics.js)
- [Expense.js](file://backend/models/Expense.js)
- [User.js](file://backend/models/User.js)
- [constants.js](file://backend/config/constants.js)
- [auth.js](file://backend/middleware/auth.js)
- [AnalyticsOverview.jsx](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx)
- [useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [analyticsService.js](file://frontend/src/services/analyticsService.js)
- [useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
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
This document provides comprehensive documentation for the employee performance analytics system within the reimbursement management platform. It explains how performance metrics are calculated, how employee rankings are determined, and how benchmarking against company-wide data is performed. It also covers expense submission frequency, approval rates, and spending efficiency calculations. Practical examples demonstrate performance scoring, peer comparison analysis, and actionable improvement recommendations. Privacy considerations, fair evaluation algorithms, and dashboard customization guidance are included, along with implementation strategies for performance incentives, top performer identification, and personalized feedback generation.

## Project Structure
The analytics system spans backend models, services, controllers, and frontend components:
- Backend models define performance and expense analytics schemas and aggregation methods.
- Controllers expose REST endpoints for analytics queries.
- Services encapsulate business logic for computing metrics and trends.
- Frontend pages and stores consume analytics APIs to render dashboards and leaderboards.

```mermaid
graph TB
subgraph "Backend"
Routes["Routes: analytics.js"]
Controller["Controller: analyticsController.js"]
Service["Service: analyticsService.js"]
Models["Models:<br/>UserPerformance.js<br/>ExpenseAnalytics.js<br/>Expense.js<br/>User.js"]
Constants["Constants: constants.js"]
Auth["Middleware: auth.js"]
end
subgraph "Frontend"
Page["Page: AnalyticsOverview.jsx"]
Hook["Hook: useAnalytics.js"]
Store["Store: useAnalyticsStore.js"]
APIService["Service: analyticsService.js"]
end
Page --> Hook
Hook --> Store
Store --> APIService
APIService --> Routes
Routes --> Controller
Controller --> Service
Service --> Models
Controller --> Auth
Models --> Constants
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)

**Section sources**
- [README.md:169-200](file://README.md#L169-L200)

## Core Components
- UserPerformance model: Stores monthly performance metrics per employee, including submission counts, approval outcomes, compliance scores, and category distributions.
- ExpenseAnalytics model: Aggregates daily company-wide expense statistics by category, status, and department.
- Analytics controller: Exposes endpoints for dashboard metrics, category breakdowns, trends, employee performance, approval rates, recent expenses, and average approval time.
- Analytics service: Implements aggregation pipelines to compute metrics, trends, and performance insights.
- Frontend analytics page and store: Fetches and renders analytics data, including summary cards, charts, and leaderboards.

Key capabilities:
- Expense submission frequency: Derived from monthly submission counts and submission dates.
- Approval rates: Calculated as approved count divided by total submitted.
- Spending efficiency: Measured via compliance score (derived from rejection rate) and average approval time.
- Peer comparison: Leaderboards rank employees by total spent, expense count, and average expense.

**Section sources**
- [UserPerformance.js:21-67](file://backend/models/UserPerformance.js#L21-L67)
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [analyticsController.js:6-282](file://backend/controllers/analyticsController.js#L6-L282)
- [analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)
- [AnalyticsOverview.jsx:40-180](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L40-L180)

## Architecture Overview
The analytics pipeline follows a layered architecture:
- Frontend triggers analytics queries via REST endpoints.
- Routes enforce authentication and authorization.
- Controllers delegate to services for computation.
- Services query models and aggregate data using MongoDB aggregation pipelines.
- Results are returned to the frontend for visualization.

```mermaid
sequenceDiagram
participant FE as "Frontend Page"
participant Store as "Analytics Store"
participant API as "Analytics API"
participant Route as "Analytics Routes"
participant Ctrl as "Analytics Controller"
participant Svc as "Analytics Service"
participant Model as "Models"
FE->>Store : fetchFullReport(params)
Store->>API : GET /analytics/full-report
API->>Route : HTTP request
Route->>Ctrl : invoke handler
Ctrl->>Svc : compute metrics
Svc->>Model : aggregate data
Model-->>Svc : aggregated results
Svc-->>Ctrl : metrics
Ctrl-->>API : JSON response
API-->>Store : data payload
Store-->>FE : update state
FE-->>FE : render charts and leaderboards
```

**Diagram sources**
- [analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [analyticsController.js:169-220](file://backend/controllers/analyticsController.js#L169-L220)
- [analyticsService.js:7-47](file://backend/services/analyticsService.js#L7-L47)
- [useAnalyticsStore.js:37-62](file://frontend/src/store/useAnalyticsStore.js#L37-L62)
- [AnalyticsOverview.jsx:17-19](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L17-L19)

## Detailed Component Analysis

### Performance Metrics Calculation
The system computes several performance indicators:
- Submission counts: totalSubmitted, totalApproved, totalRejected, totalPending.
- Monetary totals: totalAmount, approvedAmount.
- Compliance score: derived from rejection rate (compliance = 100 - rejection rate).
- Average approval time: computed as the mean difference between approvedAt and createdAt for approved expenses.
- Category distribution: grouped by category with counts and amounts.

```mermaid
flowchart TD
Start(["Aggregate from Expenses"]) --> Filter["Filter by company and month"]
Filter --> Count["Compute submission counts"]
Count --> Amounts["Sum amounts (total and approved)"]
Amounts --> ApprovalTime["Calculate average approval time"]
ApprovalTime --> Compliance["Compute compliance score"]
Compliance --> Categories["Group by category"]
Categories --> Dates["Collect submission dates"]
Dates --> Output(["Return performance object"])
```

**Diagram sources**
- [UserPerformance.js:90-162](file://backend/models/UserPerformance.js#L90-L162)

**Section sources**
- [UserPerformance.js:115-126](file://backend/models/UserPerformance.js#L115-L126)
- [UserPerformance.js:128-142](file://backend/models/UserPerformance.js#L128-L142)

### Employee Ranking Algorithms
Employee performance is ranked by total amount spent among approved expenses:
- Aggregation groups by userId and computes totalSpent, expenseCount, averageExpense, maxExpense, and lastExpenseDate.
- Results are sorted descending by totalSpent and limited to a configurable number.

```mermaid
flowchart TD
A["Match approved expenses"] --> B["Lookup user details"]
B --> C["Group by userId"]
C --> D["Compute metrics:<br/>totalSpent, expenseCount,<br/>averageExpense, maxExpense,<br/>lastExpenseDate"]
D --> E["Sort by totalSpent desc"]
E --> F["Limit to top N"]
F --> G(["Return leaderboard"])
```

**Diagram sources**
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

**Section sources**
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

### Performance Benchmarking Methods
Benchmarking compares individual performance against company-wide averages:
- Monthly trends show total, count, and average spending over time.
- Category breakdown highlights dominant expense categories.
- Department breakdown aggregates spending by department for cross-departmental comparisons.

```mermaid
classDiagram
class AnalyticsService {
+getDashboardMetrics(companyId, startDate, endDate)
+getMonthlyTrends(companyId, months)
+getCategoryBreakdown(companyId, startDate, endDate)
+getDepartmentBreakdown(companyId, startDate, endDate)
}
class Expense {
+amount : Number
+category : String
+status : String
+createdAt : Date
+userId : ObjectId
}
AnalyticsService --> Expense : "aggregates"
```

**Diagram sources**
- [analyticsService.js:7-262](file://backend/services/analyticsService.js#L7-L262)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)

**Section sources**
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)

### Expense Submission Frequency, Approval Rates, and Spending Efficiency
- Submission frequency: Derived from submission dates and monthly grouping.
- Approval rates: Computed as approved/(approved+rejected) for dashboard and trends.
- Spending efficiency: Compliance score reflects adherence to policy and reduces rejections; average approval time indicates processing speed.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Analytics API"
participant Ctrl as "Controller"
participant Svc as "Service"
FE->>API : GET /analytics/dashboard
API->>Ctrl : getDashboard()
Ctrl->>Svc : getDashboardMetrics(companyId, start, end)
Svc-->>Ctrl : {totalExpenses, totalCount, approvedCount, rejectedCount, pendingCount, approvalRate}
Ctrl-->>API : JSON
API-->>FE : metrics
```

**Diagram sources**
- [analytics.js:11](file://backend/routes/analytics.js#L11)
- [analyticsController.js:6-36](file://backend/controllers/analyticsController.js#L6-L36)
- [analyticsService.js:7-47](file://backend/services/analyticsService.js#L7-L47)

**Section sources**
- [analyticsService.js:31-46](file://backend/services/analyticsService.js#L31-L46)
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)
- [analyticsService.js:219-247](file://backend/services/analyticsService.js#L219-L247)

### Practical Examples

#### Performance Scoring
- Compliance score: 100 minus the percentage of rejected expenses for the month.
- Average approval time: Hours between expense creation and approval for approved items.

Implementation references:
- [UserPerformance.js:124-126](file://backend/models/UserPerformance.js#L124-L126)
- [UserPerformance.js:115-122](file://backend/models/UserPerformance.js#L115-L122)

#### Peer Comparison Analysis
- Top spenders leaderboard: Sorted by totalSpent from approved expenses.
- Category preference: Employees who spend more in specific categories.

Implementation references:
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)
- [UserPerformance.js:128-142](file://backend/models/UserPerformance.js#L128-L142)

#### Performance Improvement Recommendations
- Reduce rejection rate by improving documentation and categorization.
- Monitor average approval time to identify bottlenecks.
- Compare department averages to identify outliers and provide targeted training.

Implementation references:
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)

### Performance Data Privacy Considerations
- Access control: All analytics endpoints require authentication and authorization (admin/manager).
- Data minimization: Queries restrict to company-scoped records using companyId filters.
- Role-based permissions: Managers can view team analytics; admins can access full reports.

Implementation references:
- [auth.js:5-61](file://backend/middleware/auth.js#L5-L61)
- [analytics.js:7-19](file://backend/routes/analytics.js#L7-L19)
- [constants.js:1-18](file://backend/config/constants.js#L1-L18)

### Fair Evaluation Algorithms
- Rankings are based on transparent, company-wide metrics (totalSpent, expenseCount, averageExpense).
- Compliance score is derived from objective rejection data.
- Department comparisons use aggregated totals and counts to avoid bias.

Implementation references:
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)
- [UserPerformance.js:124-126](file://backend/models/UserPerformance.js#L124-L126)
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)

### Performance Dashboard Customization
- Users can adjust date ranges for dashboard metrics and trends.
- Frontend components render summary cards, category breakdown bars, monthly trend bars, and leaderboards.
- Store manages loading states, errors, and last-fetched timestamps.

Implementation references:
- [AnalyticsOverview.jsx:17-19](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L17-L19)
- [useAnalyticsStore.js:37-62](file://frontend/src/store/useAnalyticsStore.js#L37-L62)
- [useAnalytics.js:27-40](file://frontend/src/hooks/useAnalytics.js#L27-L40)

### Implementation Guidance for Performance Incentives and Feedback
- Identify top performers: Use the employee performance endpoint to extract top spenders and their metrics.
- Generate personalized feedback: Combine compliance score, average approval time, and category preferences to tailor recommendations.
- Benchmarking: Compare individual metrics against department averages and company trends.

Implementation references:
- [analytics.js:14](file://backend/routes/analytics.js#L14)
- [analyticsController.js:85-104](file://backend/controllers/analyticsController.js#L85-L104)
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

## Dependency Analysis
The analytics system exhibits clear separation of concerns:
- Routes depend on controllers for request handling.
- Controllers depend on services for business logic.
- Services depend on models for data access and aggregation.
- Frontend depends on API services and stores for data fetching and state management.

```mermaid
graph LR
FE["Frontend"] --> API["API Services"]
API --> Routes["Analytics Routes"]
Routes --> Controller["Analytics Controller"]
Controller --> Service["Analytics Service"]
Service --> Models["Models"]
Controller --> Auth["Auth Middleware"]
Models --> Constants["Constants"]
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

**Section sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)

## Performance Considerations
- Database indexing: Compound indexes on companyId and date/status improve query performance for analytics.
- Aggregation efficiency: Use pipeline stages to minimize data transfer and computation.
- Pagination and limits: Apply limits to leaderboard and recent expenses endpoints to control payload sizes.
- Caching: Consider implementing caching for frequently accessed reports (e.g., full reports) to reduce database load.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unauthorized access: Ensure the user has admin or manager role; verify JWT token validity.
- Empty or stale data: Confirm date range parameters and that analytics have been computed for the selected period.
- Slow queries: Check indexes on frequently queried fields and consider reducing the date range.

Implementation references:
- [auth.js:5-61](file://backend/middleware/auth.js#L5-L61)
- [analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)

**Section sources**
- [auth.js:5-61](file://backend/middleware/auth.js#L5-L61)
- [analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)

## Conclusion
The employee performance analytics system provides robust, company-wide insights into expense submission patterns, approval outcomes, and spending efficiency. Through transparent metrics, fair ranking algorithms, and customizable dashboards, organizations can identify top performers, detect inefficiencies, and drive continuous improvement. With strong access controls and privacy safeguards, the system ensures responsible use of sensitive data while enabling data-driven decision-making.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoints Reference
- GET /api/analytics/dashboard: Dashboard metrics for a date range.
- GET /api/analytics/expenses/categories: Category breakdown for a date range.
- GET /api/analytics/expenses/trends: Monthly spending trends.
- GET /api/analytics/employees/performance: Employee performance leaderboard.
- GET /api/analytics/full-report: Complete analytics report (admin).
- GET /api/analytics/departments: Department-wise breakdown (admin).
- GET /api/analytics/approval-rates: Approval rate trends.
- GET /api/analytics/approval-time: Average approval time.
- GET /api/analytics/recent-expenses: Recent expenses.

**Section sources**
- [README.md:193-199](file://README.md#L193-L199)
- [analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)