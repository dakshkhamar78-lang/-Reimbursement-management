# Analytics & Reporting API

<cite>
**Referenced Files in This Document**
- [server.js](file://backend/server.js)
- [api/index.js](file://backend/api/index.js)
- [routes/analytics.js](file://backend/routes/analytics.js)
- [controllers/analyticsController.js](file://backend/controllers/analyticsController.js)
- [services/analyticsService.js](file://backend/services/analyticsService.js)
- [models/Expense.js](file://backend/models/Expense.js)
- [models/User.js](file://backend/models/User.js)
- [models/ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [models/UserPerformance.js](file://backend/models/UserPerformance.js)
- [middleware/auth.js](file://backend/middleware/auth.js)
- [config/constants.js](file://backend/config/constants.js)
- [services/analyticsService.js](file://frontend/src/services/analyticsService.js)
- [hooks/useAnalytics.js](file://frontend/src/hooks/useAnalytics.js)
- [store/useAnalyticsStore.js](file://frontend/src/store/useAnalyticsStore.js)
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
This document provides comprehensive API documentation for the Analytics & Reporting RESTful endpoints. It covers HTTP methods, URL patterns under /analytics/*, request and response schemas for dashboard metrics, category breakdowns, trend analysis, and performance insights. It also documents expense statistics calculation, user performance tracking, department-wise spending analysis, and real-time data aggregation. Filtering options by date ranges, departments, categories, and user roles are included, along with data privacy considerations and aggregation limits.

## Project Structure
The analytics module is implemented as a layered architecture:
- Routes define the REST endpoints and apply authentication/authorization guards.
- Controllers handle request parsing, validation, and orchestrate service calls.
- Services encapsulate business logic and MongoDB aggregation pipelines.
- Models represent domain entities and indexes for efficient querying.
- Frontend integrates with the backend via a dedicated analytics service and Zustand store.

```mermaid
graph TB
subgraph "Backend"
R["Routes: /analytics/*"]
C["Controllers: analyticsController.js"]
S["Services: analyticsService.js"]
M1["Model: Expense.js"]
M2["Model: User.js"]
M3["Model: ExpenseAnalytics.js"]
M4["Model: UserPerformance.js"]
MW["Middleware: auth.js"]
CFG["Config: constants.js"]
end
subgraph "Frontend"
FS["Service: frontend/src/services/analyticsService.js"]
ZS["Store: frontend/src/store/useAnalyticsStore.js"]
HU["Hook: frontend/src/hooks/useAnalytics.js"]
end
R --> C --> S
S --> M1
S --> M2
S --> M3
S --> M4
R --> MW
C --> CFG
FS --> R
ZS --> FS
HU --> ZS
```

**Diagram sources**
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [models/UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)

**Section sources**
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [models/UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [config/constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)

## Core Components
- Authentication and Authorization Middleware
  - protect: Verifies JWT tokens and attaches user to request.
  - authorize: Restricts routes to admin and manager roles.
- Analytics Routes
  - GET /analytics/dashboard
  - GET /analytics/expenses/categories
  - GET /analytics/expenses/trends
  - GET /analytics/employees/performance
  - GET /analytics/approval-rates
  - GET /analytics/recent-expenses
  - GET /analytics/approval-time
  - GET /analytics/full-report (admin only)
  - GET /analytics/departments (admin only)
- Analytics Controller
  - Parses query parameters (date ranges, limits).
  - Calls analyticsService methods and returns standardized JSON responses.
- Analytics Service
  - Implements aggregation pipelines for metrics, trends, and performance.
  - Uses Expense and User models for joins and filters.
- Models
  - Expense: Stores expense records with indexes for efficient querying.
  - User: Stores user profiles and department information.
  - ExpenseAnalytics: Pre-aggregated daily analytics (schema present).
  - UserPerformance: Monthly user performance metrics (schema present).
- Frontend Integration
  - analyticsService.js: Wraps HTTP calls to backend endpoints.
  - useAnalyticsStore.js: Centralized state management with loading/error handling.
  - useAnalytics.js: Computed helpers for growth rates and top performers.

**Section sources**
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [models/Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [models/User.js:1-105](file://backend/models/User.js#L1-L105)
- [models/ExpenseAnalytics.js:1-112](file://backend/models/ExpenseAnalytics.js#L1-L112)
- [models/UserPerformance.js:1-167](file://backend/models/UserPerformance.js#L1-L167)
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:1-151](file://frontend/src/store/useAnalyticsStore.js#L1-L151)
- [hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)

## Architecture Overview
The analytics endpoints follow a clean separation of concerns:
- Routes define the contract and enforce access control.
- Controllers translate HTTP requests into service calls.
- Services encapsulate data aggregation and calculations.
- Models provide typed schemas and indexes for performance.
- Frontend consumes standardized JSON responses and manages state.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Express Server"
participant AUTH as "Auth Middleware"
participant ROUTE as "Analytics Routes"
participant CTRL as "Analytics Controller"
participant SVC as "Analytics Service"
participant DB as "MongoDB"
FE->>API : "GET /api/analytics/dashboard?startDate&endDate"
API->>AUTH : "protect()"
AUTH-->>API : "attach user"
API->>AUTH : "authorize('admin','manager')"
AUTH-->>API : "allow"
API->>ROUTE : "GET /analytics/dashboard"
ROUTE->>CTRL : "getDashboard(req,res,next)"
CTRL->>SVC : "getDashboardMetrics(companyId,start,end)"
SVC->>DB : "aggregate Expense"
DB-->>SVC : "metrics"
SVC-->>CTRL : "metrics"
CTRL-->>FE : "{success : true,data : metrics}"
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-282](file://backend/controllers/analyticsController.js#L1-L282)
- [services/analyticsService.js:1-262](file://backend/services/analyticsService.js#L1-L262)
- [middleware/auth.js:1-100](file://backend/middleware/auth.js#L1-L100)

## Detailed Component Analysis

### Endpoint Catalog and Request/Response Schemas

- GET /analytics/dashboard
  - Description: Returns dashboard summary metrics for a company within a date range.
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - startDate (optional): ISO date string.
    - endDate (optional): ISO date string.
  - Response Schema:
    - success: boolean
    - data: object
      - totalExpenses: number
      - totalCount: number
      - approvedCount: number
      - approvedAmount: number
      - rejectedCount: number
      - rejectedAmount: number
      - pendingCount: number
      - pendingAmount: number
      - approvalRate: string (percentage)
      - period: object { startDate, endDate }
  - Example Request:
    - GET /api/analytics/dashboard?startDate=2024-01-01&endDate=2024-01-31
  - Example Response:
    - {
        "success": true,
        "data": {
          "totalExpenses": 12500,
          "totalCount": 42,
          "approvedCount": 38,
          "approvedAmount": 11800,
          "rejectedCount": 2,
          "rejectedAmount": 300,
          "pendingCount": 2,
          "pendingAmount": 400,
          "approvalRate": "90.48",
          "period": { "startDate": "2024-01-01", "endDate": "2024-01-31" }
        }
      }

- GET /analytics/expenses/categories
  - Description: Category-wise breakdown within a date range.
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - startDate (optional): ISO date string.
    - endDate (optional): ISO date string.
  - Response Schema:
    - success: boolean
    - data: object
      - breakdown: array of objects
        - category: string
        - total: number
        - count: number
        - average: number
        - percentage: number (to be computed client-side)
  - Example Request:
    - GET /api/analytics/expenses/categories?startDate=2024-01-01&endDate=2024-06-30
  - Example Response:
    - {
        "success": true,
        "data": {
          "breakdown": [
            { "category": "Travel", "total": 4500, "count": 12, "average": 375.00, "percentage": 0 },
            { "category": "Meals & Entertainment", "total": 2100, "count": 8, "average": 262.50, "percentage": 0 }
          ]
        }
      }

- GET /analytics/expenses/trends
  - Description: Monthly expense trends for N months.
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - months (optional): integer (default 6).
  - Response Schema:
    - success: boolean
    - data: object
      - trends: array of objects
        - year: number
        - month: number
        - total: number
        - count: number
        - average: number
  - Example Request:
    - GET /api/analytics/expenses/trends?months=6
  - Example Response:
    - {
        "success": true,
        "data": {
          "trends": [
            { "year": 2024, "month": 1, "total": 12000, "count": 40, "average": 300.00 },
            { "year": 2024, "month": 2, "total": 13500, "count": 45, "average": 300.00 }
          ]
        }
      }

- GET /analytics/employees/performance
  - Description: Top employees by total spent (leaderboard).
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - limit (optional): integer (default 10).
  - Response Schema:
    - success: boolean
    - data: object
      - performance: array of objects
        - userId: string
        - name: string
        - email: string
        - totalSpent: number
        - expenseCount: number
        - averageExpense: number
        - maxExpense: number
        - lastExpenseDate: date
  - Example Request:
    - GET /api/analytics/employees/performance?limit=10
  - Example Response:
    - {
        "success": true,
        "data": {
          "performance": [
            { "userId": "507f1f77bcf86cd799439011", "name": "John Doe", "email": "john@example.com", "totalSpent": 12500, "expenseCount": 25, "averageExpense": 500.00, "maxExpense": 1200, "lastExpenseDate": "2024-01-28" }
          ]
        }
      }

- GET /analytics/approval-rates
  - Description: Monthly approval rates (approved/rejected/total).
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - months (optional): integer (default 6).
  - Response Schema:
    - success: boolean
    - data: object
      - trends: array of objects
        - year: number
        - month: number
        - total: number
        - approved: number
        - rejected: number
        - approvalRate: string (percentage)
  - Example Request:
    - GET /api/analytics/approval-rates?months=6
  - Example Response:
    - {
        "success": true,
        "data": {
          "trends": [
            { "year": 2024, "month": 1, "total": 42, "approved": 38, "rejected": 2, "approvalRate": "90.48" }
          ]
        }
      }

- GET /analytics/recent-expenses
  - Description: Recent expense submissions.
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - limit (optional): integer (default 10).
  - Response Schema:
    - success: boolean
    - data: object
      - expenses: array of objects
        - id: string
        - amount: number
        - currency: string
        - category: string
        - description: string
        - status: string
        - submittedBy: string
        - submittedAt: date
  - Example Request:
    - GET /api/analytics/recent-expenses?limit=10
  - Example Response:
    - {
        "success": true,
        "data": {
          "expenses": [
            { "id": "507f1f77bcf86cd799439012", "amount": 1200, "currency": "USD", "category": "Travel", "description": "Conference tickets", "status": "approved", "submittedBy": "Jane Smith", "submittedAt": "2024-01-29T10:30:00Z" }
          ]
        }
      }

- GET /analytics/approval-time
  - Description: Average approval time (hours) for approved expenses in the last N days.
  - Authentication: Required (admin, manager).
  - Query Parameters:
    - days (optional): integer (default 30).
  - Response Schema:
    - success: boolean
    - data: object
      - avgTime: number
  - Example Request:
    - GET /api/analytics/approval-time?days=30
  - Example Response:
    - {
        "success": true,
        "data": {
          "avgTime": 24.5
        }
      }

- GET /analytics/full-report
  - Description: Comprehensive analytics report combining multiple datasets.
  - Authentication: Required (admin).
  - Query Parameters:
    - startDate (optional): ISO date string.
    - endDate (optional): ISO date string.
    - months (optional): integer (default 6).
  - Response Schema:
    - success: boolean
    - data: object
      - overview: dashboard metrics
      - categories: category breakdown
      - trends: monthly trends
      - employees: employee performance
      - approvalRates: approval rate trends
      - recent: recent expenses
      - approvalTime: average approval time
  - Example Request:
    - GET /api/analytics/full-report?startDate=2024-01-01&endDate=2024-01-31&months=6
  - Example Response:
    - {
        "success": true,
        "data": {
          "overview": { /* dashboard metrics */ },
          "categories": [ /* category breakdown */ ],
          "trends": [ /* monthly trends */ ],
          "employees": [ /* employee performance */ ],
          "approvalRates": [ /* approval rate trends */ ],
          "recent": [ /* recent expenses */ ],
          "approvalTime": { "avgTime": 24.5 }
        }
      }

- GET /analytics/departments
  - Description: Department-wise spending analysis.
  - Authentication: Required (admin).
  - Query Parameters:
    - startDate (optional): ISO date string.
    - endDate (optional): ISO date string.
  - Response Schema:
    - success: boolean
    - data: object
      - breakdown: array of objects
        - department: string
        - totalAmount: number
        - expenseCount: number
        - employeeCount: number
        - averageExpense: number
  - Example Request:
    - GET /api/analytics/departments?startDate=2024-01-01&endDate=2024-03-31
  - Example Response:
    - {
        "success": true,
        "data": {
          "breakdown": [
            { "department": "Engineering", "totalAmount": 12500, "expenseCount": 25, "employeeCount": 8, "averageExpense": 500.00 }
          ]
        }
      }

**Section sources**
- [routes/analytics.js:11-19](file://backend/routes/analytics.js#L11-L19)
- [controllers/analyticsController.js:9-36](file://backend/controllers/analyticsController.js#L9-L36)
- [controllers/analyticsController.js:41-62](file://backend/controllers/analyticsController.js#L41-L62)
- [controllers/analyticsController.js:67-83](file://backend/controllers/analyticsController.js#L67-L83)
- [controllers/analyticsController.js:88-104](file://backend/controllers/analyticsController.js#L88-L104)
- [controllers/analyticsController.js:109-125](file://backend/controllers/analyticsController.js#L109-L125)
- [controllers/analyticsController.js:130-146](file://backend/controllers/analyticsController.js#L130-L146)
- [controllers/analyticsController.js:151-167](file://backend/controllers/analyticsController.js#L151-L167)
- [controllers/analyticsController.js:172-220](file://backend/controllers/analyticsController.js#L172-L220)
- [controllers/analyticsController.js:225-281](file://backend/controllers/analyticsController.js#L225-L281)

### Analytics Service Implementation
The Analytics Service encapsulates all business logic and aggregation pipelines:
- getDashboardMetrics: Aggregates counts and totals by status, computes approval rate.
- getCategoryBreakdown: Groups by category, calculates totals, counts, averages.
- getMonthlyTrends: Groups by year/month, aggregates totals, counts, averages.
- getEmployeePerformance: Joins with User collection, ranks by total spent.
- getApprovalRateTrends: Computes approval/rejection counts per month.
- getRecentExpenses: Returns latest expenses with user info.
- getAverageApprovalTime: Computes average hours between creation and approval.
- Helper methods: ObjectId conversion and cache clearing placeholder.

```mermaid
classDiagram
class AnalyticsService {
+getDashboardMetrics(companyId, startDate, endDate)
+getCategoryBreakdown(companyId, startDate, endDate)
+getMonthlyTrends(companyId, months)
+getEmployeePerformance(companyId, limit)
+getApprovalRateTrends(companyId, months)
+getRecentExpenses(companyId, limit)
+getAverageApprovalTime(companyId, days)
+toObjectID(id)
+clearCache()
}
class Expense {
+userId
+companyId
+amount
+category
+status
+createdAt
+approvedAt
}
class User {
+companyId
+firstName
+lastName
+email
+department
}
AnalyticsService --> Expense : "aggregates"
AnalyticsService --> User : "joins"
```

**Diagram sources**
- [services/analyticsService.js:5-262](file://backend/services/analyticsService.js#L5-L262)
- [models/Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [models/User.js:5-71](file://backend/models/User.js#L5-L71)

**Section sources**
- [services/analyticsService.js:7-47](file://backend/services/analyticsService.js#L7-L47)
- [services/analyticsService.js:49-76](file://backend/services/analyticsService.js#L49-L76)
- [services/analyticsService.js:78-111](file://backend/services/analyticsService.js#L78-L111)
- [services/analyticsService.js:113-158](file://backend/services/analyticsService.js#L113-L158)
- [services/analyticsService.js:160-198](file://backend/services/analyticsService.js#L160-L198)
- [services/analyticsService.js:200-217](file://backend/services/analyticsService.js#L200-L217)
- [services/analyticsService.js:219-247](file://backend/services/analyticsService.js#L219-L247)

### Data Models and Indexes
- Expense Model
  - Indexed fields: companyId, status, createdAt; userId, status, createdAt; category, status; date.
  - Includes virtuals for needsApproval and approvalProgress.
- User Model
  - Indexed fields: companyId, role; includes fullName virtual.
- ExpenseAnalytics Model
  - Daily aggregated metrics with compound indexes for efficient queries.
- UserPerformance Model
  - Monthly user performance metrics with compound indexes.

```mermaid
erDiagram
EXPENSE {
ObjectId userId
ObjectId companyId
Number amount
String category
String status
Date createdAt
Date approvedAt
}
USER {
ObjectId companyId
String firstName
String lastName
String email
String department
}
EXPENSE_ANALYTICS {
ObjectId companyId
Date date
Number totalAmount
Number totalExpenses
JSON byCategory
JSON byStatus
JSON byDepartment
Number averageAmount
Number medianAmount
}
USER_PERFORMANCE {
ObjectId companyId
ObjectId userId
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
EXPENSE }o--|| USER : "userId"
EXPENSE_ANALYTICS }o--|| COMPANY : "companyId"
USER_PERFORMANCE }o--|| USER : "userId"
USER_PERFORMANCE }o--|| COMPANY : "companyId"
```

**Diagram sources**
- [models/Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [models/User.js:5-71](file://backend/models/User.js#L5-L71)
- [models/ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [models/UserPerformance.js:3-67](file://backend/models/UserPerformance.js#L3-L67)

**Section sources**
- [models/Expense.js:130-134](file://backend/models/Expense.js#L130-L134)
- [models/User.js:73-74](file://backend/models/User.js#L73-L74)
- [models/ExpenseAnalytics.js:61-71](file://backend/models/ExpenseAnalytics.js#L61-L71)
- [models/UserPerformance.js:69-71](file://backend/models/UserPerformance.js#L69-L71)

### Frontend Integration
- analyticsService.js
  - Provides typed methods for each endpoint, forwarding query parameters.
- useAnalyticsStore.js
  - Manages analytics state, loading, error, and lastFetched timestamp.
  - Fetch actions call backend and update state.
- useAnalytics.js
  - Exposes computed helpers: getGrowthRate and getTopPerformers.

```mermaid
sequenceDiagram
participant Hook as "useAnalytics"
participant Store as "useAnalyticsStore"
participant Service as "analyticsService"
participant Backend as "Analytics Routes/Controller/Service"
Hook->>Store : "fetchDashboard({startDate,endDate})"
Store->>Service : "get('/analytics/dashboard', {params})"
Service->>Backend : "HTTP GET /api/analytics/dashboard"
Backend-->>Service : "{success : true,data}"
Service-->>Store : "response"
Store-->>Hook : "update state"
```

**Diagram sources**
- [hooks/useAnalytics.js:1-70](file://frontend/src/hooks/useAnalytics.js#L1-L70)
- [store/useAnalyticsStore.js:18-35](file://frontend/src/store/useAnalyticsStore.js#L18-L35)
- [services/analyticsService.js:7-9](file://frontend/src/services/analyticsService.js#L7-L9)

**Section sources**
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:18-134](file://frontend/src/store/useAnalyticsStore.js#L18-L134)
- [hooks/useAnalytics.js:27-40](file://frontend/src/hooks/useAnalytics.js#L27-L40)

## Dependency Analysis
- Route Dependencies
  - routes/analytics.js depends on controllers/analyticsController.js and middleware/auth.js.
- Controller Dependencies
  - controllers/analyticsController.js depends on services/analyticsService.js and models/ExpenseAnalytics.js, UserPerformance.js.
- Service Dependencies
  - services/analyticsService.js depends on models/Expense.js, models/User.js, and constants.
- Model Dependencies
  - models/Expense.js and models/User.js are used by services.
- Frontend Dependencies
  - frontend analytics service depends on backend routes.
  - frontend store depends on analytics service.

```mermaid
graph LR
R["routes/analytics.js"] --> C["controllers/analyticsController.js"]
C --> S["services/analyticsService.js"]
S --> M1["models/Expense.js"]
S --> M2["models/User.js"]
S --> M3["models/ExpenseAnalytics.js"]
S --> M4["models/UserPerformance.js"]
R --> MW["middleware/auth.js"]
C --> CFG["config/constants.js"]
FS["frontend analyticsService.js"] --> R
ZS["frontend useAnalyticsStore.js"] --> FS
HU["frontend useAnalytics.js"] --> ZS
```

**Diagram sources**
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-5](file://backend/controllers/analyticsController.js#L1-L5)
- [services/analyticsService.js:1-3](file://backend/services/analyticsService.js#L1-L3)
- [models/Expense.js:1-2](file://backend/models/Expense.js#L1-L2)
- [models/User.js:1-3](file://backend/models/User.js#L1-L3)
- [models/ExpenseAnalytics.js:1-2](file://backend/models/ExpenseAnalytics.js#L1-L2)
- [models/UserPerformance.js:1-2](file://backend/models/UserPerformance.js#L1-L2)
- [middleware/auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [config/constants.js:1-3](file://backend/config/constants.js#L1-L3)
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:1-2](file://frontend/src/store/useAnalyticsStore.js#L1-L2)
- [hooks/useAnalytics.js:1-2](file://frontend/src/hooks/useAnalytics.js#L1-L2)

**Section sources**
- [routes/analytics.js:1-22](file://backend/routes/analytics.js#L1-L22)
- [controllers/analyticsController.js:1-5](file://backend/controllers/analyticsController.js#L1-L5)
- [services/analyticsService.js:1-3](file://backend/services/analyticsService.js#L1-L3)
- [models/Expense.js:1-2](file://backend/models/Expense.js#L1-L2)
- [models/User.js:1-3](file://backend/models/User.js#L1-L3)
- [models/ExpenseAnalytics.js:1-2](file://backend/models/ExpenseAnalytics.js#L1-L2)
- [models/UserPerformance.js:1-2](file://backend/models/UserPerformance.js#L1-L2)
- [middleware/auth.js:1-3](file://backend/middleware/auth.js#L1-L3)
- [config/constants.js:1-3](file://backend/config/constants.js#L1-L3)
- [services/analyticsService.js:1-69](file://frontend/src/services/analyticsService.js#L1-L69)
- [store/useAnalyticsStore.js:1-2](file://frontend/src/store/useAnalyticsStore.js#L1-L2)
- [hooks/useAnalytics.js:1-2](file://frontend/src/hooks/useAnalytics.js#L1-L2)

## Performance Considerations
- Aggregation Pipelines
  - Prefer aggregation over multiple queries for dashboard metrics and category breakdowns.
  - Use $match early to reduce dataset size.
- Indexing
  - Expense model has strategic indexes for companyId/status/date and userId/status/date.
  - User model indexed by companyId and role.
  - Consider adding indexes for ExpenseAnalytics and UserPerformance as needed.
- Pagination and Limits
  - Controllers enforce limits (e.g., recent expenses, employee performance) to prevent large payloads.
- Caching Strategy
  - Analytics service includes a placeholder clearCache method; consider integrating Redis or in-memory cache for frequently accessed dashboards.
- Real-time Updates
  - For real-time dashboards, consider WebSockets or periodic polling with ETags/last-modified headers.
- Large Dataset Optimization
  - Use cursor-based pagination or server-side filtering for exports.
  - Batch processing for full-report generation.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication Failures
  - Ensure Authorization header contains a valid Bearer token.
  - Verify token signature and expiration.
- Authorization Failures
  - Confirm user role is admin or manager.
- Validation Errors
  - Query parameters must be valid dates or integers.
- Empty Results
  - Adjust date ranges or increase limit values.
- Performance Issues
  - Reduce date range or limit values.
  - Ensure proper indexing on Expense and User collections.

**Section sources**
- [middleware/auth.js:5-48](file://backend/middleware/auth.js#L5-L48)
- [middleware/auth.js:50-61](file://backend/middleware/auth.js#L50-L61)
- [controllers/analyticsController.js:13-18](file://backend/controllers/analyticsController.js#L13-L18)
- [controllers/analyticsController.js:43-47](file://backend/controllers/analyticsController.js#L43-L47)
- [controllers/analyticsController.js:69-74](file://backend/controllers/analyticsController.js#L69-L74)
- [controllers/analyticsController.js:90-95](file://backend/controllers/analyticsController.js#L90-L95)
- [controllers/analyticsController.js:111-116](file://backend/controllers/analyticsController.js#L111-L116)
- [controllers/analyticsController.js:134-137](file://backend/controllers/analyticsController.js#L134-L137)
- [controllers/analyticsController.js:154-158](file://backend/controllers/analyticsController.js#L154-L158)
- [controllers/analyticsController.js:176-180](file://backend/controllers/analyticsController.js#L176-L180)
- [controllers/analyticsController.js:229-232](file://backend/controllers/analyticsController.js#L229-L232)

## Conclusion
The Analytics & Reporting API provides a robust set of endpoints for retrieving dashboard metrics, category distributions, time-series trends, employee performance, approval rates, recent expenses, and department-wise spending. The backend enforces strict authentication and authorization, while the service layer leverages MongoDB aggregations for efficient computation. The frontend integrates seamlessly with a centralized store and helper hooks. With proper indexing, caching, and pagination, the system scales effectively for large datasets and supports real-time monitoring.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Filtering Options Reference
- Date Range Filtering
  - startDate and endDate query parameters supported by most endpoints.
- Department Filtering
  - Use department-specific endpoints or join with User model for department-aware queries.
- Category Filtering
  - Category breakdowns are grouped by category; filter by category in client-side logic if needed.
- User Roles
  - Admin and Manager roles are enforced via middleware; some endpoints are admin-only.

**Section sources**
- [controllers/analyticsController.js:13-18](file://backend/controllers/analyticsController.js#L13-L18)
- [controllers/analyticsController.js:43-47](file://backend/controllers/analyticsController.js#L43-L47)
- [controllers/analyticsController.js:69-74](file://backend/controllers/analyticsController.js#L69-L74)
- [controllers/analyticsController.js:90-95](file://backend/controllers/analyticsController.js#L90-L95)
- [controllers/analyticsController.js:111-116](file://backend/controllers/analyticsController.js#L111-L116)
- [controllers/analyticsController.js:134-137](file://backend/controllers/analyticsController.js#L134-L137)
- [controllers/analyticsController.js:154-158](file://backend/controllers/analyticsController.js#L154-L158)
- [controllers/analyticsController.js:176-180](file://backend/controllers/analyticsController.js#L176-L180)
- [controllers/analyticsController.js:229-232](file://backend/controllers/analyticsController.js#L229-L232)

### Data Privacy Considerations
- Access Control
  - All analytics endpoints require authentication and restrict access by role.
- Data Minimization
  - Return only necessary fields in responses; avoid exposing sensitive user details unless required.
- Export Controls
  - Implement rate limits and audit logs for export endpoints (admin-only).
- Compliance
  - Ensure adherence to regional data protection regulations (GDPR, CCPA) when exporting analytics.

**Section sources**
- [middleware/auth.js:5-48](file://backend/middleware/auth.js#L5-L48)
- [middleware/auth.js:50-61](file://backend/middleware/auth.js#L50-L61)
- [routes/analytics.js:7-9](file://backend/routes/analytics.js#L7-L9)
- [routes/analytics.js:18-19](file://backend/routes/analytics.js#L18-L19)