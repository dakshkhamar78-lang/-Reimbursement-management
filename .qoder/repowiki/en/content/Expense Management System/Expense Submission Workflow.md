# Expense Submission Workflow

<cite>
**Referenced Files in This Document**
- [expenseController.js](file://backend/controllers/expenseController.js)
- [routes/expenses.js](file://backend/routes/expenses.js)
- [Expense.js](file://backend/models/Expense.js)
- [constants.js](file://backend/config/constants.js)
- [currencyService.js](file://backend/services/currencyService.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [auth.js](file://backend/middleware/auth.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [Company.js](file://backend/models/Company.js)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
- [useExpenseStore.js](file://frontend/src/store/useExpenseStore.js)
- [expenseService.js](file://frontend/src/services/index.js)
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
This document provides a comprehensive guide to the expense submission workflow, covering the complete process from expense creation to initial approval initialization. It documents the expense creation API endpoint, form validation requirements, data transformation logic, role-based access control, company currency conversion, and automatic approval chain initialization. Practical examples, validation rules, error handling scenarios, and guidance for extending validation rules and customizing submission forms are included.

## Project Structure
The expense submission workflow spans both backend and frontend components:
- Backend: Express routes, controllers, models, services, and middleware orchestrate the creation, validation, currency conversion, and approval initialization.
- Frontend: React components and stores manage user input, form submission, and receipt upload.

```mermaid
graph TB
subgraph "Frontend"
FE_Submit["SubmitExpense.jsx"]
FE_Store["useExpenseStore.js"]
FE_Service["expenseService.js"]
end
subgraph "Backend"
BE_Route["routes/expenses.js"]
BE_Controller["controllers/expenseController.js"]
BE_Model_Expense["models/Expense.js"]
BE_Model_ApprovalFlow["models/ApprovalFlow.js"]
BE_Model_Company["models/Company.js"]
BE_Service_Currency["services/currencyService.js"]
BE_Service_Approval["services/approvalEngineService.js"]
BE_MW_Auth["middleware/auth.js"]
BE_MW_Error["middleware/errorHandler.js"]
end
FE_Submit --> FE_Store
FE_Store --> FE_Service
FE_Service --> BE_Route
BE_Route --> BE_MW_Auth
BE_Route --> BE_Controller
BE_Controller --> BE_Model_Expense
BE_Controller --> BE_Model_Company
BE_Controller --> BE_Service_Currency
BE_Controller --> BE_Service_Approval
BE_Controller --> BE_Model_ApprovalFlow
BE_Controller --> BE_MW_Error
```

**Diagram sources**
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [expenseService.js:39-83](file://frontend/src/services/index.js#L39-L83)
- [routes/expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)

**Section sources**
- [routes/expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)

## Core Components
- Expense Creation Endpoint: POST /api/expenses validates input, converts currency if needed, persists the expense, and initializes the approval chain.
- Form Validation: Express-validator rules enforce required fields, numeric constraints, ISO date format, and minimum description length.
- Data Transformation: Currency conversion service converts submitted amounts to company currency; the controller stores both converted and original amounts.
- Role-Based Access Control: Authentication middleware verifies tokens; authorization middleware restricts access by roles.
- Approval Chain Initialization: Approval engine service finds a matching approval flow and builds the approver chain.

**Section sources**
- [routes/expenses.js:8-24](file://backend/routes/expenses.js#L8-L24)
- [expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [auth.js:5-74](file://backend/middleware/auth.js#L5-L74)
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)

## Architecture Overview
The expense submission workflow follows a layered architecture:
- Frontend collects user input and submits via service layer.
- Backend routes apply authentication and validation middleware.
- Controller orchestrates currency conversion and approval initialization.
- Services encapsulate business logic for currency conversion and approval engine.
- Models define schemas and virtuals for approval progress and status.

```mermaid
sequenceDiagram
participant FE as "Frontend SubmitExpense.jsx"
participant Store as "useExpenseStore.js"
participant Service as "expenseService.js"
participant Route as "routes/expenses.js"
participant AuthMW as "middleware/auth.js"
participant Ctrl as "controllers/expenseController.js"
participant Comp as "models/Company.js"
participant Cur as "services/currencyService.js"
participant Exp as "models/Expense.js"
participant AppSvc as "services/approvalEngineService.js"
FE->>Store : "handleSubmit()"
Store->>Service : "createExpense(expenseData)"
Service->>Route : "POST /api/expenses"
Route->>AuthMW : "protect()"
AuthMW-->>Route : "attach user"
Route->>Ctrl : "createExpense()"
Ctrl->>Comp : "findById(companyId)"
Comp-->>Ctrl : "company with currency"
Ctrl->>Cur : "convertAmount(amount, currency, companyCurrency)"
Cur-->>Ctrl : "convertedAmount, rate"
Ctrl->>Exp : "create(expense)"
Exp-->>Ctrl : "saved expense"
Ctrl->>AppSvc : "initializeApprovalChain(expense)"
AppSvc-->>Ctrl : "approvalResult"
Ctrl-->>Service : "201 Created {expense, approvalInitialized, autoApproved}"
Service-->>Store : "response"
Store-->>FE : "navigate to /expenses"
```

**Diagram sources**
- [SubmitExpense.jsx:51-82](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L51-L82)
- [useExpenseStore.js:107-126](file://frontend/src/store/useExpenseStore.js#L107-L126)
- [expenseService.js:55-58](file://frontend/src/services/index.js#L55-L58)
- [routes/expenses.js:18-24](file://backend/routes/expenses.js#L18-L24)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [Expense.js:46-98](file://backend/models/Expense.js#L46-L98)
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)

## Detailed Component Analysis

### Expense Creation API Endpoint
- Endpoint: POST /api/expenses
- Authentication: Required (Bearer token)
- Authorization: Roles permitted include employee, manager, admin
- Request Body Fields:
  - amount: number, must be greater than 0
  - currency: string, 3-character ISO code
  - category: string, non-empty after trimming
  - description: string, minimum 10 characters after trimming
  - date: ISO date string
  - originalAmount: optional number
  - metadata: optional object
- Processing Steps:
  1. Validate required fields and formats.
  2. Load company by user's companyId and compare currency.
  3. Convert amount if currency differs using currencyService.
  4. Persist expense with status PENDING and company currency.
  5. Initialize approval chain via approvalEngineService.
  6. Return success with approval initialization status.

```mermaid
flowchart TD
Start(["POST /api/expenses"]) --> Validate["Validate request body<br/>amount, currency, category,<br/>description, date"]
Validate --> Valid{"All validations pass?"}
Valid --> |No| Return400["Return 400 Bad Request"]
Valid --> |Yes| LoadCompany["Load company by user.companyId"]
LoadCompany --> Found{"Company found?"}
Found --> |No| Return404["Return 404 Not Found"]
Found --> |Yes| CompareCurrency{"Currency differs from company?"}
CompareCurrency --> |Yes| Convert["Convert amount via currencyService"]
CompareCurrency --> |No| SkipConvert["Skip conversion"]
Convert --> SaveExpense["Save expense with converted amount"]
SkipConvert --> SaveExpense
SaveExpense --> InitApproval["Initialize approval chain"]
InitApproval --> Return201["Return 201 Created with approval status"]
```

**Diagram sources**
- [routes/expenses.js:8-24](file://backend/routes/expenses.js#L8-L24)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)

**Section sources**
- [routes/expenses.js:8-24](file://backend/routes/expenses.js#L8-L24)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)

### Form Validation Requirements
- Backend validation rules enforced by express-validator:
  - amount: must be a float greater than 0
  - currency: string with exactly 3 characters
  - category: trimmed and non-empty
  - description: trimmed with minimum 10 characters
  - date: valid ISO date string
- Frontend validation:
  - Amount input type number with min 0.01 and step 0.01
  - Date input constrained to past dates
  - Receipt file size limited to 5MB and accepted image/PDF types

**Section sources**
- [routes/expenses.js:8-15](file://backend/routes/expenses.js#L8-L15)
- [SubmitExpense.jsx:107-137](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L107-L137)
- [SubmitExpense.jsx:42-49](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L42-L49)

### Data Transformation Logic
- Currency Conversion:
  - If submitted currency differs from company currency, convert using exchange rates.
  - Store both converted amount and original amount with conversion rate.
- Company Currency Determination:
  - Company model defines currency and country; defaults to USD if unspecified.
- Category Validation:
  - Backend enforces presence and trimming.
  - Frontend provides a curated list of categories.

**Section sources**
- [expenseController.js:61-82](file://backend/controllers/expenseController.js#L61-L82)
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)
- [Company.js:10-15](file://backend/models/Company.js#L10-L15)
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)

### Role-Based Access Control
- Authentication:
  - Token verification middleware attaches user to request.
- Authorization:
  - Route protection ensures all expense routes are private.
  - Additional authorization helpers support role-based restrictions elsewhere in the app.

**Section sources**
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [routes/expenses.js:18-24](file://backend/routes/expenses.js#L18-L24)

### Automatic Approval Chain Initialization
- Matching Flow:
  - Approval engine finds a matching flow based on company and expense conditions.
  - If none found, falls back to default flow or auto-approves depending on configuration.
- Chain Construction:
  - Builds approver chain from flow levels, activating the first level and setting current approver.
- Decision Processing:
  - Handles approval/rejection and moves to next level or finalizes approval.

```mermaid
classDiagram
class Expense {
+string userId
+string companyId
+number amount
+number originalAmount
+string currency
+string category
+string description
+date date
+string status
+array approvalChain
+number conversionRate
+initializeApprovalChain(approvers)
+processDecision(approverId, decision, comments)
}
class ApprovalFlow {
+string companyId
+string name
+string type
+array levels
+boolean isActive
+boolean isDefault
+matchesConditions(expense)
+findDefaultForCompany(companyId)
+findMatchingFlow(companyId, expense)
}
class ApprovalEngineService {
+initializeApprovalChain(expense, flow)
+processDecision(expenseId, approverId, decision, comments)
+checkPercentageThreshold(expense, level, percentageRequired)
+getPendingApprovals(userId)
+getApprovalHistory(expenseId)
}
Expense --> ApprovalFlow : "references via approvalFlowId"
ApprovalEngineService --> Expense : "initializes/updates"
ApprovalEngineService --> ApprovalFlow : "finds matching flow"
```

**Diagram sources**
- [Expense.js:46-200](file://backend/models/Expense.js#L46-L200)
- [ApprovalFlow.js:46-161](file://backend/models/ApprovalFlow.js#L46-L161)
- [approvalEngineService.js:8-169](file://backend/services/approvalEngineService.js#L8-L169)

**Section sources**
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)

### Practical Examples

#### Example: Valid Expense Submission Request
- Request Body (JSON):
  - amount: positive decimal
  - currency: three-letter ISO code
  - category: one of predefined categories
  - description: at least 10 characters
  - date: ISO date string
- Expected Response:
  - Status: 201 Created
  - Data includes expense object, approvalInitialized flag, and autoApproved flag

#### Example: Currency Conversion Scenario
- Submitted: amount=100, currency=EUR, company currency=USD
- Backend converts EUR to USD using exchange rate
- Stored: amount=convertedAmount, originalAmount=100, currency=USD, conversionRate=rate

#### Example: Approval Chain Initialization
- Matching flow found for company and expense
- Approval chain built with first-level approvers activated
- Current approver set to first in chain

**Section sources**
- [expenseController.js:86-113](file://backend/controllers/expenseController.js#L86-L113)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)

### Field Validation Rules and Error Handling
- Validation Rules:
  - amount: must be greater than 0
  - currency: exactly 3 characters
  - category: required and trimmed
  - description: minimum 10 characters after trimming
  - date: valid ISO date
- Error Responses:
  - 400 Bad Request for missing or invalid fields
  - 404 Not Found when company not found
  - 403 Forbidden for unauthorized access
  - 500 Internal Server Error for unhandled exceptions

**Section sources**
- [routes/expenses.js:8-15](file://backend/routes/expenses.js#L8-L15)
- [expenseController.js:51-59](file://backend/controllers/expenseController.js#L51-L59)
- [auth.js:15-44](file://backend/middleware/auth.js#L15-L44)
- [errorHandler.js:2-43](file://backend/middleware/errorHandler.js#L2-L43)

### Common Issues and Guidance
- Amount Formatting:
  - Ensure amount is a positive decimal; frontend enforces min 0.01 and step 0.01.
- Currency Selection:
  - Use valid 3-character ISO codes; backend validates length and format.
  - Company currency defaults to USD if unspecified.
- Category Validation:
  - Use one of the predefined categories; maintain consistency with backend constants.
- Extending Validation Rules:
  - Add new express-validator rules in the route definition and ensure corresponding frontend constraints.
- Customizing Submission Forms:
  - Update frontend categories list and validation constraints while keeping backend rules aligned.

**Section sources**
- [SubmitExpense.jsx:8-17](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L8-L17)
- [SubmitExpense.jsx:107-137](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L107-L137)
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [routes/expenses.js:8-15](file://backend/routes/expenses.js#L8-L15)

## Dependency Analysis
The expense submission workflow exhibits clear separation of concerns:
- Routes depend on authentication middleware and controller actions.
- Controller depends on models for persistence and services for business logic.
- Services encapsulate external integrations (currency rates) and internal workflows (approval engine).
- Frontend depends on service layer and store for state management.

```mermaid
graph LR
FE["SubmitExpense.jsx"] --> Store["useExpenseStore.js"]
Store --> Service["expenseService.js"]
Service --> Route["routes/expenses.js"]
Route --> Auth["middleware/auth.js"]
Route --> Ctrl["controllers/expenseController.js"]
Ctrl --> ModelE["models/Expense.js"]
Ctrl --> ModelC["models/Company.js"]
Ctrl --> SvcCur["services/currencyService.js"]
Ctrl --> SvcApp["services/approvalEngineService.js"]
Ctrl --> ModelAF["models/ApprovalFlow.js"]
Ctrl --> Err["middleware/errorHandler.js"]
```

**Diagram sources**
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [expenseService.js:39-83](file://frontend/src/services/index.js#L39-L83)
- [routes/expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)

**Section sources**
- [routes/expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)

## Performance Considerations
- Currency conversion caching: Exchange rates are cached to reduce external API calls.
- Indexes on models: Compound indexes improve query performance for expense retrieval and filtering.
- File upload limits: Frontend and backend enforce file size limits to prevent large payloads.
- Pagination: Backend supports pagination to limit response sizes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Authentication Failures:
  - Invalid or expired token results in 401 Unauthorized.
- Authorization Failures:
  - Insufficient roles or permissions yield 403 Forbidden.
- Validation Errors:
  - Missing or invalid fields produce 400 Bad Request with detailed error messages.
- Company Not Found:
  - If user's companyId does not resolve to a company, returns 404 Not Found.
- Approval Initialization Issues:
  - If no matching approval flow is found, workflow may auto-approve or default behavior applies.

**Section sources**
- [auth.js:15-44](file://backend/middleware/auth.js#L15-L44)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)
- [errorHandler.js:2-43](file://backend/middleware/errorHandler.js#L2-L43)
- [expenseController.js:65-68](file://backend/controllers/expenseController.js#L65-L68)
- [approvalEngineService.js:16-22](file://backend/services/approvalEngineService.js#L16-L22)

## Conclusion
The expense submission workflow integrates robust validation, currency conversion, and approval initialization. The backend enforces strict validation rules and handles cross-currency transactions seamlessly, while the frontend provides a user-friendly interface with appropriate constraints. The approval engine dynamically constructs approval chains based on configured flows, ensuring scalable and customizable workflows.