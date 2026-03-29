# Monthly Expense Trends

<cite>
**Referenced Files in This Document**
- [analyticsController.js](file://backend/controllers/analyticsController.js)
- [analyticsService.js](file://backend/services/analyticsService.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [analytics.js](file://backend/routes/analytics.js)
- [useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [analyticsService.js](file://frontend/src/services/analyticsService.js)
- [useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
- [AnalyticsOverview.jsx](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx)
- [AnalyticsOverview.css](file://frontend/src/pages/Analytics/AnalyticsOverview.css)
- [Overview.jsx](file://frontend/src/pages/Analytics/Overview.jsx)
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
This document explains the monthly expense trends analysis system implemented in the reimbursement management platform. It covers how time-series data is collected, aggregated, and transformed into actionable insights. The system computes monthly totals, growth rates, and provides visualizations for trend interpretation. It also outlines practical approaches for smoothing, forecasting, anomaly detection, and building trend-based recommendations.

## Project Structure
The system spans backend and frontend layers:
- Backend exposes analytics endpoints, performs aggregations, and manages models for daily analytics and user performance.
- Frontend consumes analytics endpoints, computes derived metrics (like growth rate), and renders trend charts.

```mermaid
graph TB
subgraph "Backend"
R["Routes<br/>/api/analytics/*"]
C["Controllers<br/>analyticsController.js"]
S["Services<br/>analyticsService.js"]
M1["Model<br/>Expense"]
M2["Model<br/>ExpenseAnalytics"]
M3["Model<br/>UserPerformance"]
CFG["Config<br/>constants.js"]
end
subgraph "Frontend"
FE_SVC["Service<br/>analyticsService.js"]
STORE["Store<br/>useAnalyticsStore.js"]
HOOK["Hook<br/>useAnalytics.js"]
PAGE["Page<br/>AnalyticsOverview.jsx"]
CSS["Styles<br/>AnalyticsOverview.css"]
end
R --> C --> S --> M1
S --> M2
S --> M3
CFG --> S
FE_SVC --> R
STORE --> FE_SVC
HOOK --> STORE
PAGE --> HOOK
PAGE --> CSS
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [AnalyticsOverview.css:152-231](file://frontend/src/pages/Analytics/AnalyticsOverview.css#L152-L231)

**Section sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [AnalyticsOverview.css:152-231](file://frontend/src/pages/Analytics/AnalyticsOverview.css#L152-L231)

## Core Components
- Backend analytics controller: orchestrates requests for dashboard, category breakdown, monthly trends, performance, and reports.
- Analytics service: executes MongoDB aggregations to compute monthly totals, approval rates, and performance metrics.
- Models:
  - Expense: raw transactional data with timestamps and status.
  - ExpenseAnalytics: pre-aggregated daily analytics for fast reporting.
  - UserPerformance: per-user monthly KPIs including compliance and approval time.
- Frontend:
  - Service layer: wraps HTTP calls to backend analytics endpoints.
  - Store: centralized state for analytics data and loading/error states.
  - Hook: derived computations (e.g., growth rate) and actions to fetch data.
  - Page: renders category breakdown, monthly trends bar chart, and leaderboards.

Key analytics outputs used for trend analysis:
- Monthly totals, counts, and averages grouped by year/month.
- Growth rate computed from adjacent monthly totals.
- Approval rate trends over months.

**Section sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [ExpenseAnalytics.js:64-107](file://backend/models/ExpenseAnalytics.js#L64-L107)
- [UserPerformance.js:73-162](file://backend/models/UserPerformance.js#L73-L162)
- [analyticsService.js:25-30](file://frontend/src/services/analyticsService.js#L25-L30)
- [useAnalyticsStore.js:82-98](file://frontend/src/store/useAnalyticsStore.js#L82-L98)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)

## Architecture Overview
The system follows a layered architecture:
- Routes define protected endpoints for analytics.
- Controllers parse query parameters and delegate to services.
- Services perform aggregations on the Expense collection and optionally on pre-aggregated models.
- Frontend composes multiple analytics views and derives metrics client-side.

```mermaid
sequenceDiagram
participant FE as "Frontend Page"
participant Store as "useAnalyticsStore"
participant Hook as "useAnalytics Hook"
participant FESvc as "analyticsService.js"
participant Router as "routes/analytics.js"
participant Ctrl as "analyticsController.js"
participant Svc as "analyticsService.js"
participant DB as "MongoDB"
FE->>Store : fetchMonthlyTrends({ months })
Store->>Hook : dispatch action
Hook->>FESvc : getExpenseTrends(params)
FESvc->>Router : GET /api/analytics/expenses/trends
Router->>Ctrl : getMonthlyTrends
Ctrl->>Svc : getMonthlyTrends(companyId, months)
Svc->>DB : Expense.aggregate(...)
DB-->>Svc : monthly totals
Svc-->>Ctrl : trends[]
Ctrl-->>FESvc : { trends }
FESvc-->>Store : trends[]
Store-->>FE : monthlyTrends state updated
FE->>Hook : getGrowthRate()
Hook-->>FE : growth percentage
```

**Diagram sources**
- [analytics.js:11-13](file://backend/routes/analytics.js#L11-L13)
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [analyticsService.js:25-30](file://frontend/src/services/analyticsService.js#L25-L30)
- [useAnalyticsStore.js:82-98](file://frontend/src/store/useAnalyticsStore.js#L82-L98)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)

## Detailed Component Analysis

### Backend: Monthly Trends Aggregation
The backend computes monthly trends by grouping expenses by year and month, returning total amounts, counts, and averages. The controller accepts a months parameter to constrain the time window.

```mermaid
flowchart TD
Start(["Controller receives request"]) --> Parse["Parse query params<br/>months, dates"]
Parse --> BuildMatch["Build match stage for companyId and date range"]
BuildMatch --> Group["Group by year and month"]
Group --> Sort["Sort ascending by year, month"]
Sort --> Format["Format output: {year, month, total, count, average}"]
Format --> End(["Return trends"])
```

**Diagram sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)

**Section sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)

### Frontend: Growth Rate Calculation
The frontend calculates the month-over-month growth rate from the latest two data points. This is a simple percentage change metric indicating whether spending increased or decreased compared to the previous month.

```mermaid
flowchart TD
A["monthlyTrends array"] --> L["Get latest and previous entries"]
L --> CheckPrev{"previous.total > 0?"}
CheckPrev --> |No| Zero["Return 0"]
CheckPrev --> |Yes| Calc["((latest - previous) / previous) * 100"]
Calc --> Round["Round to 2 decimals"]
Round --> Out["Return growth percentage"]
```

**Diagram sources**
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

**Section sources**
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

### Frontend: Monthly Trend Visualization
The frontend renders a bar chart of monthly totals. Bars are sized relative to the maximum value in the series, and labels show abbreviated month names.

```mermaid
flowchart TD
Data["monthlyTrends"] --> Slice["Take last N months"]
Slice --> Max["Compute max(total)"]
Max --> Map["Map to bars:<br/>height = (total/max)*100%"]
Map --> Render["Render bars with labels/values"]
```

**Diagram sources**
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)
- [AnalyticsOverview.css:174-227](file://frontend/src/pages/Analytics/AnalyticsOverview.css#L174-L227)

**Section sources**
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)
- [AnalyticsOverview.css:174-227](file://frontend/src/pages/Analytics/AnalyticsOverview.css#L174-L227)

### Backend: Approval Rate Trends
Approval rate trends are computed monthly by counting approved and rejected expenses and deriving a percentage. This complements spending trends by highlighting policy adherence and processing throughput.

```mermaid
flowchart TD
Start(["Build date range"]) --> Match["Match expenses in range"]
Match --> Group["Group by year/month"]
Group --> Count["Count total, approved, rejected"]
Count --> Rate["Compute approvalRate = approved/total*100"]
Rate --> Out(["Return trends[]"])
```

**Diagram sources**
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)

**Section sources**
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)

### Backend: Daily Analytics Model
The ExpenseAnalytics model stores pre-aggregated daily metrics (totals, category breakdowns, statuses, departments, averages, medians). It includes static methods to aggregate daily data and compute category totals over a date range.

```mermaid
classDiagram
class ExpenseAnalytics {
+companyId
+date
+totalAmount
+totalExpenses
+byCategory
+byStatus
+byDepartment
+averageAmount
+medianAmount
+aggregateDaily(companyId, startDate, endDate)
+getCategoryBreakdown(companyId, startDate, endDate)
}
```

**Diagram sources**
- [ExpenseAnalytics.js:3-112](file://backend/models/ExpenseAnalytics.js#L3-L112)

**Section sources**
- [ExpenseAnalytics.js:64-107](file://backend/models/ExpenseAnalytics.js#L64-L107)

### Backend: User Performance Model
The UserPerformance model captures per-user monthly KPIs such as submission counts, approved/rejected totals, average approval time, compliance score, and category distributions. It provides static methods to fetch monthly performance and to aggregate from raw expenses.

```mermaid
classDiagram
class UserPerformance {
+companyId
+userId
+month
+totalSubmitted
+totalApproved
+totalRejected
+totalPending
+totalAmount
+approvedAmount
+averageApprovalTime
+complianceScore
+submissionDates[]
+categories[{category,count,amount}]
+getMonthlyPerformance(companyId,userId,month)
+aggregateFromExpenses(companyId,userId,month)
}
```

**Diagram sources**
- [UserPerformance.js:3-167](file://backend/models/UserPerformance.js#L3-L167)

**Section sources**
- [UserPerformance.js:73-162](file://backend/models/UserPerformance.js#L73-L162)

### Backend: Expense Model
The Expense model defines the core transactional data for reimbursements, including amount, currency, category, status, timestamps, and approval chain. Indexes optimize common analytics queries.

```mermaid
classDiagram
class Expense {
+userId
+companyId
+amount
+originalAmount
+currency
+category
+subcategory
+description
+date
+receipts[]
+status
+currentApproverId
+approvalChain[]
+conversionRate
+approvedAt
+metadata
+paidAt
}
```

**Diagram sources**
- [Expense.js:46-212](file://backend/models/Expense.js#L46-L212)

**Section sources**
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)

### Backend: Constants and Categories
Constants define expense statuses and categories used across the system. These inform filtering and categorization in analytics.

**Section sources**
- [constants.js:7-72](file://backend/config/constants.js#L7-L72)

## Dependency Analysis
- Routes depend on controllers.
- Controllers depend on services.
- Services depend on models and constants.
- Frontend depends on backend routes via the service layer.
- Store and hook depend on the service layer.
- Page depends on hook and CSS for rendering.

```mermaid
graph LR
FE_Page["AnalyticsOverview.jsx"] --> FE_Hook["useAnalytics.js"]
FE_Hook --> FE_Store["useAnalyticsStore.js"]
FE_Store --> FE_Svc["analyticsService.js"]
FE_Svc --> BE_Routes["routes/analytics.js"]
BE_Routes --> BE_Ctrl["analyticsController.js"]
BE_Ctrl --> BE_Svc["analyticsService.js"]
BE_Svc --> BE_Model1["Expense.js"]
BE_Svc --> BE_Model2["ExpenseAnalytics.js"]
BE_Svc --> BE_Model3["UserPerformance.js"]
BE_Svc --> BE_Consts["constants.js"]
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)

**Section sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)

## Performance Considerations
- Aggregation efficiency: The monthly trends aggregation groups by year and month and sorts chronologically. Ensure appropriate indexes exist on date and status fields to minimize collection scans.
- Pre-aggregated models: The ExpenseAnalytics model stores daily aggregates, enabling fast date-range queries and category rollups without scanning raw transactions.
- Query scoping: Controllers and services compute date ranges client-side and pass them to aggregations, reducing payload sizes.
- Frontend rendering: The bar chart scales bars relative to the maximum value, avoiding expensive computations during render.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- Empty or partial trend data:
  - Verify the months parameter and date range passed to the backend.
  - Confirm that expenses exist within the selected period and have approved/pending statuses as expected.
- Growth rate returns zero:
  - Occurs when the previous month’s total is zero. This is expected for the first month in the series.
- Approval rate anomalies:
  - Check that statuses are correctly mapped to constants and that the aggregation filters by status accurately.
- Rendering inconsistencies:
  - Ensure the monthly trends array is sorted chronologically and that the maximum value for scaling is computed correctly.

**Section sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)

## Conclusion
The system provides a robust foundation for monthly expense trend analysis. Backend aggregations deliver accurate monthly totals and approval metrics, while the frontend enables intuitive visualizations and simple derived metrics like growth rate. With pre-aggregated models and optimized queries, the system scales to larger datasets and supports further enhancements such as moving averages, seasonal decomposition, and anomaly detection.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Trend Calculation Algorithms
- Monthly totals:
  - Group by year and month; sum amounts and counts; compute averages.
- Growth rate:
  - Percentage change between the latest and previous month totals.
- Approval rate trends:
  - Count approved and rejected per month; compute percentage.

**Section sources**
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

### Time-Series Data Processing
- Sorting: Results are sorted chronologically by year and month.
- Windowing: Controllers accept a months parameter to constrain the analysis window.
- Granularity: Monthly grouping balances detail with smoothness for trend interpretation.

**Section sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)

### Historical Comparison Methods
- Adjacent month comparison: Use the previous month’s total to compute growth rate.
- Fixed baseline: Compare against a fixed historical period (e.g., Q1 average) by adjusting the date range.

**Section sources**
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

### Moving Averages and Smoothing
- Simple moving average (SMA): Average of the last N months’ totals.
- Exponential moving average (EMA): Weighted average emphasizing recent periods.
- Seasonal decomposition: Separate trend, seasonal, and residual components using monthly lags.

[No sources needed since this section provides general guidance]

### Forecast Modeling
- Naive forecast: Repeat the most recent observation.
- Drift model: Add a constant trend derived from the last two points.
- Seasonal naive: Use the same month from the previous year.
- Linear regression: Fit a line over recent months to project future totals.

[No sources needed since this section provides general guidance]

### Seasonal Pattern Detection
- Month-over-month ratios: Identify recurring peaks and troughs.
- Z-scores: Flag months significantly above/below the seasonal average.
- STL decomposition: Decompose series into trend, seasonal, and remainder components.

[No sources needed since this section provides general guidance]

### Anomaly Detection
- Statistical thresholds: Flag totals exceeding 2–3 standard deviations from the mean.
- Change-point detection: Identify structural shifts in the series.
- Isolation Forest: Use tree-based anomaly scoring on monthly features.

[No sources needed since this section provides general guidance]

### Data Smoothing Techniques
- Box–Jenkins methods: ARIMA with seasonal differencing.
- Lowess/Loess: Locally weighted regression for trend estimation.
- Filtering: Apply Butterworth or Chebyshev filters to reduce noise.

[No sources needed since this section provides general guidance]

### Trend Interpretation Guidelines
- Contextualize growth: Compare to budget targets and prior years.
- Segment by category: Investigate which categories drive changes.
- Correlate with events: Align spikes with company events or policy changes.
- Monitor approval rates: Declines may indicate bottlenecks or policy drift.

[No sources needed since this section provides general guidance]

### Customizing Trend Analysis Windows
- Adjust months parameter in the frontend to expand or shrink the analysis window.
- Modify date range logic in controllers/services to support custom start/end dates.

**Section sources**
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)

### Implementing Trend Alerts
- Define thresholds: e.g., growth rate > X% or decline > Y% over consecutive months.
- Combine with approval rate: Flag periods with both unusual spending and low approval rates.
- Notify stakeholders: Integrate with notification channels to escalate flagged periods.

[No sources needed since this section provides general guidance]

### Generating Trend-Based Recommendations
- Recommend budget adjustments when sustained growth exceeds targets.
- Suggest policy tightening if approval rates drop alongside rising totals.
- Propose category-specific controls for top-spending categories.

[No sources needed since this section provides general guidance]

### Visualization Examples
- Bar chart: Monthly totals scaled to the maximum value for visual balance.
- Line chart: Smoothed trend using moving averages.
- Heatmap: Monthly totals by category to reveal seasonal patterns.

**Section sources**
- [AnalyticsOverview.jsx:107-134](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L107-L134)
- [AnalyticsOverview.css:174-227](file://frontend/src/pages/Analytics/AnalyticsOverview.css#L174-L227)

### Three.js Integration Notes
- The Overview page indicates Three.js integration readiness; consider replacing the bar chart with interactive 3D visualizations for deeper exploration.

**Section sources**
- [Overview.jsx:32-35](file://frontend/src/pages/Analytics/Overview.jsx#L32-L35)