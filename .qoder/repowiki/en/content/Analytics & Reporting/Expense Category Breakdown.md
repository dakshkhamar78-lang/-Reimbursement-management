# Expense Category Breakdown

<cite>
**Referenced Files in This Document**
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [analyticsService.js](file://backend/services/analyticsService.js)
- [analyticsController.js](file://backend/controllers/analyticsController.js)
- [analytics.js](file://backend/routes/analytics.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [User.js](file://backend/models/User.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [UserPerformance.js](file://backend/models/UserPerformance.js)
- [AnalyticsOverview.jsx](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx)
- [useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [analyticsService.js](file://frontend/src/services/analyticsService.js)
- [useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
- [StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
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
This document explains the expense category breakdown analytics system, focusing on how categories are classified, aggregated, and visualized. It covers the hierarchical category structure, aggregation methods, percentage calculations, and trend analysis across time periods. Practical guidance is included for configuring categories, creating custom categories, filtering by category, designing category taxonomies, inheritance patterns, and tracking category performance. Recommendations are also provided for category-specific reporting, budget allocation analytics, and optimization strategies.

## Project Structure
The analytics system spans backend models, services, controllers, and routes, plus frontend components and state management. The backend aggregates expense data by category and time, while the frontend renders category breakdowns and trends.

```mermaid
graph TB
subgraph "Backend"
Routes["Routes<br/>analytics.js"]
Controller["Controller<br/>analyticsController.js"]
Service["Service<br/>analyticsService.js"]
ModelExpense["Model<br/>Expense.js"]
ModelAnalytics["Model<br/>ExpenseAnalytics.js"]
ModelUser["Model<br/>User.js"]
Constants["Constants<br/>constants.js"]
ApprovalEngine["Approval Engine<br/>approvalEngineService.js"]
end
subgraph "Frontend"
Page["Page<br/>AnalyticsOverview.jsx"]
Store["Store<br/>useAnalyticsStore.js"]
Hook["Hook<br/>useAnalytics.js"]
APIService["Service<br/>analyticsService.js"]
StatsCard["Component<br/>StatsCard.jsx"]
end
Routes --> Controller
Controller --> Service
Service --> ModelExpense
Service --> ModelUser
Service --> ModelAnalytics
Controller --> APIService
APIService --> Routes
Page --> Hook
Hook --> Store
Store --> APIService
Page --> StatsCard
Service --> Constants
Service --> ApprovalEngine
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [approvalEngineService.js:282-304](file://backend/services/approvalEngineService.js#L282-L304)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)

**Section sources**
- [README.md:169-200](file://README.md#L169-L200)
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [approvalEngineService.js:282-304](file://backend/services/approvalEngineService.js#L282-L304)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)

## Core Components
- Category taxonomy and classification:
  - Backend defines a curated list of standard categories for expense classification.
  - Expenses are stored with a category field and optional subcategory for granularity.
- Aggregation and analytics:
  - Service methods compute category totals, counts, averages, and monthly trends.
  - Controllers expose endpoints for category breakdown, trends, and full reports.
  - Optional pre-aggregated model supports category-by-date rollups.
- Frontend presentation:
  - Components render category breakdown bars, monthly trends, and leaderboards.
  - Store and hooks manage analytics state and computed metrics.

Key implementation references:
- Category taxonomy definition: [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- Expense category fields: [Expense.js:77-86](file://backend/models/Expense.js#L77-L86)
- Category breakdown aggregation: [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- Monthly trends aggregation: [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- Category endpoint controller: [analyticsController.js:38-62](file://backend/controllers/analyticsController.js#L38-L62)
- Pre-aggregated analytics model: [ExpenseAnalytics.js:3-58](file://backend/models/ExpenseAnalytics.js#L3-L58)

**Section sources**
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [Expense.js:77-86](file://backend/models/Expense.js#L77-L86)
- [analyticsService.js:49-111](file://backend/services/analyticsService.js#L49-L111)
- [analyticsController.js:38-62](file://backend/controllers/analyticsController.js#L38-L62)
- [ExpenseAnalytics.js:3-58](file://backend/models/ExpenseAnalytics.js#L3-L58)

## Architecture Overview
The category analytics pipeline follows a clear separation of concerns:
- Data ingestion: Expenses are persisted with category and metadata.
- Processing: Aggregation pipelines compute category totals and trends.
- Presentation: Controllers expose endpoints; frontend components render charts and summaries.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Analytics Routes"
participant CTRL as "Analytics Controller"
participant SVC as "Analytics Service"
participant EXP as "Expense Model"
participant USR as "User Model"
FE->>API : GET /analytics/expenses/categories
API->>CTRL : route handler
CTRL->>SVC : getCategoryBreakdown(companyId, dates)
SVC->>EXP : aggregate(category totals)
EXP-->>SVC : grouped results
SVC-->>CTRL : breakdown array
CTRL-->>FE : JSON response
FE->>API : GET /analytics/expenses/trends
API->>CTRL : route handler
CTRL->>SVC : getMonthlyTrends(companyId, months)
SVC->>EXP : aggregate(monthly totals)
EXP-->>SVC : trends array
SVC-->>CTRL : trends
CTRL-->>FE : JSON response
```

**Diagram sources**
- [analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [analyticsController.js:38-111](file://backend/controllers/analyticsController.js#L38-L111)
- [analyticsService.js:49-111](file://backend/services/analyticsService.js#L49-L111)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)

## Detailed Component Analysis

### Category Taxonomy and Classification
- Standard categories are defined centrally for consistency across the system.
- Expenses include category and optional subcategory fields for hierarchical grouping.
- Approval engine conditions can reference category for workflow routing.

```mermaid
classDiagram
class Expense {
+string category
+string subcategory
+number amount
+date createdAt
}
class Constants {
+string[] EXPENSE_CATEGORIES
}
class ApprovalEngineService {
+evaluateCondition(condition, expense) boolean
+evaluateHybridCondition(condition, expense) boolean
}
Expense --> Constants : "uses category list"
ApprovalEngineService --> Expense : "reads category"
```

**Diagram sources**
- [Expense.js:77-86](file://backend/models/Expense.js#L77-L86)
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [approvalEngineService.js:282-304](file://backend/services/approvalEngineService.js#L282-L304)

Practical guidance:
- Configure categories in the constants file to maintain a single source of truth.
- Use subcategories for finer-grained reporting (e.g., "Meals & Entertainment" with subcategories like "Client Dinner").
- Align approval workflows with categories to automate routing decisions.

**Section sources**
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [Expense.js:77-86](file://backend/models/Expense.js#L77-L86)
- [approvalEngineService.js:282-304](file://backend/services/approvalEngineService.js#L282-L304)

### Category Breakdown Aggregation
- The service groups expenses by category, computing total amounts, counts, and averages.
- Percentages are computed on the frontend for responsive rendering and interactivity.
- The controller sets default date ranges and delegates to the service.

```mermaid
flowchart TD
Start(["Start getCategoryBreakdown"]) --> Match["Match expenses by company and date range"]
Match --> Group["Group by category"]
Group --> Sort["Sort by total descending"]
Sort --> Map["Map to breakdown items<br/>with totals, counts, averages"]
Map --> CalcPct["Set percentage = 0 (frontend calc)"]
CalcPct --> End(["Return breakdown"])
```

**Diagram sources**
- [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [analyticsController.js:38-62](file://backend/controllers/analyticsController.js#L38-L62)

Implementation references:
- Aggregation pipeline: [analyticsService.js:50-67](file://backend/services/analyticsService.js#L50-L67)
- Controller defaults and response: [analyticsController.js:38-62](file://backend/controllers/analyticsController.js#L38-L62)

**Section sources**
- [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [analyticsController.js:38-62](file://backend/controllers/analyticsController.js#L38-L62)

### Monthly Trends and Percentage Calculations
- Monthly trends aggregate total amounts, counts, and averages across calendar months.
- Frontend calculates percentages relative to the largest category or trend value for visualization.
- Growth rate computation compares consecutive monthly totals.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Analytics Routes"
participant CTRL as "Analytics Controller"
participant SVC as "Analytics Service"
participant EXP as "Expense Model"
FE->>API : GET /analytics/expenses/trends?months=6
API->>CTRL : route handler
CTRL->>SVC : getMonthlyTrends(companyId, 6)
SVC->>EXP : aggregate(monthly totals)
EXP-->>SVC : trends array
SVC-->>CTRL : trends
CTRL-->>FE : JSON response
FE->>FE : compute percentages and growth rate
```

**Diagram sources**
- [analytics.js:13-13](file://backend/routes/analytics.js#L13-L13)
- [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

Implementation references:
- Trends aggregation: [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- Growth rate calculation: [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

**Section sources**
- [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

### Department and Employee Category Insights
- Department breakdown correlates user departments with expense totals and counts.
- Employee performance highlights top spenders and spending patterns by category.

```mermaid
flowchart TD
Start(["Start getDepartmentBreakdown"]) --> Users["Load users with departments"]
Users --> MapDepts["Build user-to-department map"]
MapDepts --> Expenses["Load expenses for date range"]
Expenses --> GroupDepts["Aggregate by department<br/>totals, counts, unique employees"]
GroupDepts --> Normalize["Normalize values to floats"]
Normalize --> End(["Return department breakdown"])
```

**Diagram sources**
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)
- [User.js:50-52](file://backend/models/User.js#L50-L52)

Implementation references:
- Department aggregation: [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)
- Employee performance: [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

**Section sources**
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)
- [analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)

### Category Performance Tracking and Reporting
- User performance model captures per-user category distributions for deeper insights.
- Frontend components render category breakdowns and allow filtering by category.

```mermaid
classDiagram
class UserPerformance {
+uuid companyId
+uuid userId
+date month
+number totalSubmitted
+number totalAmount
+array categories
}
class AnalyticsOverview {
+renderCategoryBreakdown()
+renderMonthlyTrends()
}
UserPerformance --> AnalyticsOverview : "feeds category distribution"
```

**Diagram sources**
- [UserPerformance.js:1-70](file://backend/models/UserPerformance.js#L1-L70)
- [AnalyticsOverview.jsx:78-105](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L78-L105)

Implementation references:
- User performance schema: [UserPerformance.js:1-70](file://backend/models/UserPerformance.js#L1-L70)
- Category rendering: [AnalyticsOverview.jsx:78-105](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L78-L105)

**Section sources**
- [UserPerformance.js:1-70](file://backend/models/UserPerformance.js#L1-L70)
- [AnalyticsOverview.jsx:78-105](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L78-L105)

## Dependency Analysis
The system exhibits clean separation of concerns with explicit dependencies:
- Routes depend on controllers.
- Controllers depend on services.
- Services depend on models and constants.
- Frontend depends on API services and state stores.

```mermaid
graph LR
Routes["routes/analytics.js"] --> Controller["controllers/analyticsController.js"]
Controller --> Service["services/analyticsService.js"]
Service --> Expense["models/Expense.js"]
Service --> User["models/User.js"]
Service --> AnalyticsModel["models/ExpenseAnalytics.js"]
Service --> Constants["config/constants.js"]
Controller --> APIService["frontend services/analyticsService.js"]
Page["AnalyticsOverview.jsx"] --> Hook["hooks/useAnalytics.js"]
Hook --> Store["store/useAnalyticsStore.js"]
Store --> APIService
```

**Diagram sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)

**Section sources**
- [analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [AnalyticsOverview.jsx:1-187](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L1-L187)
- [useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)

## Performance Considerations
- Indexing: Expense model includes compound indexes for efficient filtering by company, status, and date.
- Aggregation efficiency: Use targeted date ranges and leverage indexes to minimize pipeline cost.
- Frontend rendering: Defer percentage calculations to the client to keep server responses lightweight.
- Caching: Consider adding caching for repeated queries (e.g., category breakdowns) to reduce database load.

Recommendations:
- Add indexes on category and status for faster category-based aggregations.
- Paginate or limit results for large date ranges to avoid heavy aggregations.
- Cache frequent reports (e.g., last 6 months) to improve responsiveness.

**Section sources**
- [Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [analyticsController.js:176-200](file://backend/controllers/analyticsController.js#L176-L200)

## Troubleshooting Guide
Common issues and resolutions:
- Empty category breakdown:
  - Verify category values exist in the database and match the taxonomy.
  - Confirm date range selection and company filter.
- Incorrect percentages:
  - Ensure frontend computes percentages against the correct denominator (e.g., total of top category).
- Slow performance:
  - Narrow the date range or add appropriate indexes.
  - Avoid unnecessary sorts or projections in aggregation pipelines.
- Missing department data:
  - Confirm users have department fields populated and expenses fall within the selected period.

**Section sources**
- [AnalyticsOverview.jsx:78-105](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L78-L105)
- [analyticsController.js:222-281](file://backend/controllers/analyticsController.js#L222-L281)

## Conclusion
The expense category breakdown analytics system provides a robust foundation for categorizing, aggregating, and visualizing expense data. By leveraging standardized categories, efficient aggregation pipelines, and frontend-driven visualizations, organizations can gain actionable insights into spending patterns, trends, and performance. Extending the system with budget allocation analytics and automated category optimization will further enhance decision-making capabilities.

## Appendices

### Practical Examples

- Category configuration:
  - Define categories in the constants file to ensure consistency across the platform.
  - Reference: [constants.js:56-72](file://backend/config/constants.js#L56-L72)

- Custom category creation:
  - Extend the category list in constants and update any dependent workflows or approvals.
  - Reference: [constants.js:56-72](file://backend/config/constants.js#L56-L72)

- Category-based filtering:
  - Filter expenses by category in the aggregation pipeline or apply category filters in the frontend.
  - References: [analyticsService.js:50-67](file://backend/services/analyticsService.js#L50-L67), [Expense.js:77-86](file://backend/models/Expense.js#L77-L86)

- Category taxonomy design:
  - Use a hierarchical structure with categories and subcategories for granular reporting.
  - Reference: [Expense.js:83-86](file://backend/models/Expense.js#L83-L86)

- Category inheritance patterns:
  - Approval conditions can reference category to inherit workflow behavior.
  - Reference: [approvalEngineService.js:282-304](file://backend/services/approvalEngineService.js#L282-L304)

- Category performance tracking:
  - Use user performance models to track per-user category distributions.
  - Reference: [UserPerformance.js:60-64](file://backend/models/UserPerformance.js#L60-L64)

- Implementing category-specific reporting:
  - Build reports around category totals, counts, and averages; present with charts and tables.
  - References: [analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76), [AnalyticsOverview.jsx:78-105](file://frontend/src/pages/Analytics/AnalyticsOverview.jsx#L78-L105)

- Budget allocation analytics:
  - Compare category totals against budgets; flag overruns and suggest optimizations.
  - Use monthly trends to identify seasonal variations and adjust allocations accordingly.
  - References: [analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111), [useAnalytics.js:27-35](file://frontend/src/hooks/useAnalytics.js#L27-L35)

- Category optimization recommendations:
  - Identify top-spending categories and investigate outliers.
  - Use approval rate trends to assess policy adherence and adjust workflows.
  - References: [analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198), [analyticsController.js:64-83](file://backend/controllers/analyticsController.js#L64-L83)