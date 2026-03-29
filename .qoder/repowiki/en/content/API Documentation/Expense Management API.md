# Expense Management API

<cite>
**Referenced Files in This Document**
- [expenses.js](file://backend/routes/expenses.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [Expense.js](file://backend/models/Expense.js)
- [ocrService.js](file://backend/services/ocrService.js)
- [currencyService.js](file://backend/services/currencyService.js)
- [constants.js](file://backend/config/constants.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [errorHandler.js](file://backend/middleware/errorHandler.js)
- [api.js](file://backend/api/index.js)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
- [useExpenses.js](file://frontend/src/hooks/useExpenses.js)
- [api.js](file://frontend/src/services/api.js)
- [useExpenseStore.js](file://frontend/src/store/useExpenseStore.js)
- [expenseService.js](file://frontend/src/services/expenseService.js)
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
This document provides comprehensive API documentation for the Expense Management RESTful endpoints. It covers HTTP methods, URL patterns under /expenses/*, request/response schemas for expense CRUD operations, receipt upload with OCR processing, and multi-currency support. It also documents the expense submission workflow, status tracking (pending, approved, rejected), receipt image upload handling, automatic expense categorization, examples of expense creation requests with file uploads, expense retrieval by status, bulk operations, OCR integration with Tesseract.js, currency conversion API usage, and expense validation rules. Error handling for file uploads, invalid amounts, and missing receipts is included.

## Project Structure
The Expense Management API follows a layered architecture:
- Routes define endpoint patterns and apply authentication middleware
- Controllers handle request processing, validation, and orchestration
- Models represent data structures and business logic
- Services encapsulate domain-specific operations (OCR, currency conversion, approvals)
- Middleware handles cross-cutting concerns (security, error handling)
- Frontend integrates with the backend via Axios and stores state with Zustand

```mermaid
graph TB
subgraph "Frontend"
FE_Submit["SubmitExpense.jsx"]
FE_Store["useExpenseStore.js"]
FE_Service["expenseService.js"]
FE_API["api.js"]
end
subgraph "Backend"
Routes["expenses.js"]
Controller["expenseController.js"]
Model_Expense["Expense.js"]
Model_Approval["ApprovalFlow.js"]
Service_OCR["ocrService.js"]
Service_Currency["currencyService.js"]
Service_Approval["approvalEngineService.js"]
Constants["constants.js"]
ErrorHandler["errorHandler.js"]
API["api/index.js"]
end
FE_Submit --> FE_Store
FE_Store --> FE_Service
FE_Service --> FE_API
FE_API --> Routes
Routes --> Controller
Controller --> Model_Expense
Controller --> Service_Approval
Controller --> Service_OCR
Controller --> Service_Currency
Controller --> Model_Approval
Controller --> Constants
Controller --> ErrorHandler
API --> ErrorHandler
```

**Diagram sources**
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [api.js:1-50](file://backend/api/index.js#L1-L50)
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [expenseService.js:1-50](file://frontend/src/services/expenseService.js#L1-L50)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

**Section sources**
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)
- [errorHandler.js:1-51](file://backend/middleware/errorHandler.js#L1-L51)
- [api.js:1-50](file://backend/api/index.js#L1-L50)
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [expenseService.js:1-50](file://frontend/src/services/expenseService.js#L1-L50)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Core Components
- Expense model defines the data structure, indexes, virtuals for approval progress, and methods for approval chain initialization and decisions.
- Expense controller orchestrates creation, retrieval, updates, deletion, and receipt upload with OCR processing.
- Approval engine service manages approval flows, thresholds, and status transitions.
- OCR service integrates Tesseract.js for receipt parsing.
- Currency service handles conversion rates and caching.
- Frontend components integrate with the backend via Axios and manage state with Zustand.

**Section sources**
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

## Architecture Overview
The system implements a RESTful API with role-based access control and automated approval workflows. Requests flow from the frontend through Axios to Express routes, validated by express-validator, processed by controllers, persisted via Mongoose models, and enriched by services for OCR and currency conversion. Approval logic is handled by the approval engine, which interacts with the ApprovalFlow model.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant API as "Express Routes (/expenses)"
participant Ctrl as "Expense Controller"
participant Model as "Expense Model"
participant AppSvc as "Approval Engine Service"
participant CurSvc as "Currency Service"
participant OCR as "OCR Service"
Client->>API : POST /api/expenses
API->>Ctrl : createExpense(req,res,next)
Ctrl->>CurSvc : convertAmount(amount, from, to)
CurSvc-->>Ctrl : {convertedAmount, rate}
Ctrl->>Model : create(expense)
Model-->>Ctrl : expense
Ctrl->>AppSvc : initializeApprovalChain(expense)
AppSvc-->>Ctrl : {initialized, autoApproved}
Ctrl-->>Client : 201 Created {expense, approval info}
Client->>API : POST /api/expenses/ : id/receipt
API->>Ctrl : uploadReceipt(req,res,next)
Ctrl->>OCR : processReceipt(imagePath)
OCR-->>Ctrl : {merchant, date, total, confidence}
Ctrl->>Model : push receipt with OCR data
Model-->>Ctrl : saved expense
Ctrl-->>Client : 200 OK {message, ocrData, receipt}
```

**Diagram sources**
- [expenses.js:18-27](file://backend/routes/expenses.js#L18-L27)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [expenseController.js:260-298](file://backend/controllers/expenseController.js#L260-L298)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

## Detailed Component Analysis

### Expense Endpoints
- Base path: /api/expenses
- Authentication: All routes protected by JWT middleware
- Authorization: Role-based access (employee, manager, admin)

Endpoints:
- GET / - Retrieve expenses with filtering and pagination
- GET /my - Retrieve current user's expenses
- GET /:id - Retrieve a specific expense
- POST / - Create a new expense
- PUT /:id - Update an existing expense
- DELETE /:id - Delete an expense
- POST /:id/receipt - Upload and process receipt with OCR

Validation rules (express-validator):
- amount: positive float (> 0)
- currency: 3-character ISO code
- category: non-empty string
- description: minimum 10 characters
- date: valid ISO 8601 date

Response format:
- Success: { success: true, data: { ... } }
- Error: { success: false, message: string, stack?: string }

**Section sources**
- [expenses.js:8-27](file://backend/routes/expenses.js#L8-L27)
- [expenseController.js:124-187](file://backend/controllers/expenseController.js#L124-L187)
- [expenseController.js:224-255](file://backend/controllers/expenseController.js#L224-L255)
- [expenseController.js:192-219](file://backend/controllers/expenseController.js#L192-L219)
- [expenseController.js:303-338](file://backend/controllers/expenseController.js#L303-L338)
- [expenseController.js:343-364](file://backend/controllers/expenseController.js#L343-L364)
- [expenseController.js:260-298](file://backend/controllers/expenseController.js#L260-L298)

### Expense Data Model
The Expense model defines the schema and computed properties:
- Fields: userId, companyId, amount, originalAmount, currency, category, subcategory, description, date, receipts[], status, currentApproverId, approvalChain[], conversionRate, approvedAt, metadata, paidAt
- Indexes: compound indexes for efficient querying by company/status/date
- Virtuals: needsApproval, approvalProgress
- Methods: initializeApprovalChain, processDecision
- Statics: findByCompanyAndStatus

Receipt schema includes:
- imageUrl: string
- ocrData: merchant, date, total, confidence, rawText
- uploadedAt: date

Approval chain schema includes:
- approverId, level, status, comments, decidedAt

**Section sources**
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [Expense.js:130-149](file://backend/models/Expense.js#L130-L149)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [Expense.js:202-207](file://backend/models/Expense.js#L202-L207)

### Approval Workflow
ApprovalEngineService:
- initializeApprovalChain: builds approval chain based on ApprovalFlow configuration
- processDecision: handles approval/rejection, threshold checks, and status transitions
- getPendingApprovals: retrieves expenses awaiting user action
- getApprovalHistory: returns approval chain details
- evaluateCondition: supports amount/category/hybrid conditions

ApprovalFlow model:
- Levels with approverRoleId, specificApproverId, percentageRequired, and conditional rules
- Triggers for amountThreshold, categories, departments
- Methods to match conditions and retrieve approvers

Status transitions:
- PENDING -> APPROVED (auto or manual)
- PENDING -> REJECTED (on rejection)
- NEEDS_REVISION (manual updates allowed)

**Section sources**
- [approvalEngineService.js:8-73](file://backend/services/approvalEngineService.js#L8-L73)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)
- [approvalEngineService.js:187-216](file://backend/services/approvalEngineService.js#L187-L216)
- [approvalEngineService.js:247-301](file://backend/services/approvalEngineService.js#L247-L301)
- [ApprovalFlow.js:4-83](file://backend/models/ApprovalFlow.js#L4-L83)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)

### Receipt Upload and OCR Processing
Upload handling:
- Multer configuration with disk storage, 5MB size limit, allowed types: jpeg, jpg, png, pdf
- File naming with unique suffix
- Validation: error thrown for invalid file types

OCR processing:
- Tesseract.js worker initialization
- Text recognition and structured data extraction (merchant, date, total, items)
- Confidence scoring and raw text retention
- Error handling with meaningful messages

Response includes OCR data and stored receipt metadata.

**Section sources**
- [expenseController.js:11-40](file://backend/controllers/expenseController.js#L11-L40)
- [expenseController.js:260-298](file://backend/controllers/expenseController.js#L260-L298)
- [ocrService.js:9-44](file://backend/services/ocrService.js#L9-L44)
- [ocrService.js:46-176](file://backend/services/ocrService.js#L46-L176)

### Multi-Currency Support
CurrencyService:
- Exchange rate API integration (exchangerate-api.com)
- Rate caching with expiry (1 hour for individual rates, 24 hours for supported currencies)
- convertAmount: returns original/converted amounts and rate
- detectCurrency: maps country codes to currencies
- Supported currencies: USD, EUR, GBP, JPY, CAD, AUD, INR

Expense creation:
- Converts submitted amount to company currency if different
- Stores originalAmount and conversionRate
- Uses company currency for display and reporting

**Section sources**
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)
- [currencyService.js:58-88](file://backend/services/currencyService.js#L58-L88)
- [expenseController.js:72-82](file://backend/controllers/expenseController.js#L72-L82)
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)

### Expense Categories
Available categories are defined centrally and used for validation and selection.

**Section sources**
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [expenseController.js:369-374](file://backend/controllers/expenseController.js#L369-L374)

### Frontend Integration
Frontend components demonstrate:
- Expense submission form with validation and receipt upload
- Store actions for CRUD operations and receipt upload
- Service layer mapping to backend endpoints
- Axios interceptors for authentication and error handling

**Section sources**
- [SubmitExpense.jsx:19-82](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L19-L82)
- [useExpenseStore.js:42-69](file://frontend/src/store/useExpenseStore.js#L42-L69)
- [useExpenseStore.js:107-126](file://frontend/src/store/useExpenseStore.js#L107-L126)
- [useExpenseStore.js:171-192](file://frontend/src/store/useExpenseStore.js#L171-L192)
- [expenseService.js:3-46](file://frontend/src/services/expenseService.js#L3-L46)
- [api.js:14-96](file://frontend/src/services/api.js#L14-L96)

## Dependency Analysis
```mermaid
classDiagram
class ExpenseController {
+createExpense(req,res,next)
+getExpenses(req,res,next)
+getMyExpenses(req,res,next)
+getExpense(req,res,next)
+updateExpense(req,res,next)
+deleteExpense(req,res,next)
+uploadReceipt(req,res,next)
+getCategories(req,res)
}
class ExpenseModel {
+initializeApprovalChain(approvers)
+processDecision(approverId,decision,comments)
+virtual needsApproval
+virtual approvalProgress
}
class ApprovalEngineService {
+initializeApprovalChain(expense,flow)
+processDecision(expenseId,approverId,decision,comments)
+getPendingApprovals(userId)
+getApprovalHistory(expenseId)
+evaluateCondition(condition,expense)
}
class ApprovalFlowModel {
+matchesConditions(expense)
+findDefaultForCompany(companyId)
+findMatchingFlow(companyId,expense)
}
class OCRAPI {
+processReceipt(imagePath)
+parseReceiptText(text)
}
class CurrencyAPI {
+convertAmount(amount,from,to)
+getConversionRate(from,to)
+getSupportedCurrencies()
}
ExpenseController --> ExpenseModel : "uses"
ExpenseController --> ApprovalEngineService : "uses"
ExpenseController --> OCRAPI : "uses"
ExpenseController --> CurrencyAPI : "uses"
ApprovalEngineService --> ApprovalFlowModel : "uses"
ExpenseModel --> ApprovalFlowModel : "references"
```

**Diagram sources**
- [expenseController.js:45-374](file://backend/controllers/expenseController.js#L45-L374)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [approvalEngineService.js:8-301](file://backend/services/approvalEngineService.js#L8-L301)
- [ApprovalFlow.js:99-161](file://backend/models/ApprovalFlow.js#L99-L161)
- [ocrService.js:17-176](file://backend/services/ocrService.js#L17-L176)
- [currencyService.js:46-88](file://backend/services/currencyService.js#L46-L88)

**Section sources**
- [expenseController.js:1-10](file://backend/controllers/expenseController.js#L1-L10)
- [Expense.js:1-3](file://backend/models/Expense.js#L1-L3)
- [approvalEngineService.js:1-5](file://backend/services/approvalEngineService.js#L1-L5)
- [ApprovalFlow.js:1-2](file://backend/models/ApprovalFlow.js#L1-L2)
- [ocrService.js:1](file://backend/services/ocrService.js#L1)
- [currencyService.js:1](file://backend/services/currencyService.js#L1)

## Performance Considerations
- Database indexing: Compound indexes on companyId/status/date improve query performance for filtered lists.
- Pagination: GET endpoints support page and limit parameters to control result sets.
- Caching: CurrencyService caches exchange rates to reduce external API calls.
- File upload limits: 5MB cap prevents excessive memory usage during OCR processing.
- Compression: Gzip compression reduces payload sizes.
- Worker lifecycle: OCR worker is initialized once and reused to minimize overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common errors and resolutions:
- 400 Bad Request: Validation failures (missing fields, invalid amount, unsupported currency, invalid date, insufficient description length)
- 401 Unauthorized: Invalid or expired JWT token
- 403 Forbidden: Insufficient permissions (non-owner editing/deleting, unauthorized viewing)
- 404 Not Found: Expense or resource not found (CastError handling)
- 413 Payload Too Large: File exceeds 5MB limit
- 415 Unsupported Media Type: Invalid file type (only JPEG, PNG, PDF allowed)
- 500 Internal Server Error: Server-side exceptions caught by centralized error handler

Error handling specifics:
- Validation errors return array of error messages
- CastError mapped to "Resource not found"
- Duplicate key errors treated as validation errors
- JWT errors mapped to appropriate HTTP status codes

**Section sources**
- [errorHandler.js:2-43](file://backend/middleware/errorHandler.js#L2-L43)
- [expenseController.js:52-59](file://backend/controllers/expenseController.js#L52-L59)
- [expenseController.js:262-264](file://backend/controllers/expenseController.js#L262-L264)
- [expenseController.js:317-320](file://backend/controllers/expenseController.js#L317-L320)

## Conclusion
The Expense Management API provides a robust, secure, and scalable solution for expense tracking with integrated approval workflows, OCR-powered receipt processing, and multi-currency support. The architecture separates concerns effectively, with clear boundaries between routes, controllers, models, and services. Frontend integration demonstrates practical usage patterns for submission, retrieval, and file upload scenarios.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Reference

Base URL: /api/expenses

#### Authentication
- Header: Authorization: Bearer <token>
- All routes protected by JWT middleware

#### Validation Rules
- amount: number > 0.01
- currency: 3-character ISO code (e.g., USD, EUR, GBP)
- category: non-empty string (from predefined list)
- description: string with minimum 10 characters
- date: valid ISO 8601 date string

#### Endpoints

GET /
- Query parameters: status, category, startDate, endDate, page, limit
- Response: { success: true, data: { expenses, pagination } }

GET /my
- Query parameters: status, page, limit
- Response: { success: true, data: { expenses, pagination } }

GET /:id
- Path parameter: id (ObjectId)
- Response: { success: true, data: { expense, approvalProgress, needsApproval } }

POST /
- Request body: { amount, currency, category, description, date, originalAmount?, metadata? }
- Response: { success: true, data: { expense, approvalInitialized, autoApproved } }

PUT /:id
- Path parameter: id (ObjectId)
- Request body: { amount?, category?, description?, date?, metadata? }
- Response: { success: true, data: { expense } }

DELETE /:id
- Path parameter: id (ObjectId)
- Response: { success: true, data: { message } }

POST /:id/receipt
- Path parameter: id (ObjectId)
- Form data: receipt (file)
- Response: { success: true, data: { message, ocrData, receipt } }

GET /categories
- Response: { success: true, data: { categories } }

#### Example Requests

Expense Creation (multipart/form-data):
- Endpoint: POST /api/expenses
- Headers: Content-Type: application/json
- Body:
  {
    "amount": 125.50,
    "currency": "USD",
    "category": "Meals & Entertainment",
    "description": "Client dinner at Restaurant XYZ",
    "date": "2023-10-15",
    "metadata": {
      "merchant": "Restaurant XYZ",
      "location": "New York, NY",
      "tags": ["client-meeting", "dinner"],
      "project": "Project Alpha"
    }
  }

Expense Retrieval by Status:
- Endpoint: GET /api/expenses
- Query: ?status=pending&page=1&limit=20
- Response: { success: true, data: { expenses, pagination } }

Bulk Operations:
- Use pagination parameters (page, limit) to iterate through results
- Filter by status, category, or date range for targeted bulk processing

Receipt Upload:
- Endpoint: POST /api/expenses/:id/receipt
- Headers: Content-Type: multipart/form-data
- Body: receipt=<file>
- Response includes OCR-extracted merchant, date, total, and confidence score

#### Status Tracking
- PENDING: Initial state, awaiting approval
- APPROVED: Fully approved and ready for payment
- REJECTED: Rejected by approver(s)
- NEEDS_REVISION: Requires corrections before re-submission

Approval Progress:
- Virtual property showing percentage of completed approvals
- Needs approval: True when status is pending and approval chain has pending items

#### Error Handling Examples
- Validation failure: { success: false, message: "Amount must be greater than 0" }
- File upload error: { success: false, message: "Only images (JPEG, PNG) and PDF files are allowed" }
- Currency conversion error: { success: false, message: "Unable to convert currency" }
- OCR processing error: { success: false, message: "Failed to process receipt image" }

**Section sources**
- [expenses.js:18-27](file://backend/routes/expenses.js#L18-L27)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [expenseController.js:124-187](file://backend/controllers/expenseController.js#L124-L187)
- [expenseController.js:224-255](file://backend/controllers/expenseController.js#L224-L255)
- [expenseController.js:260-298](file://backend/controllers/expenseController.js#L260-L298)
- [expenseController.js:303-338](file://backend/controllers/expenseController.js#L303-L338)
- [expenseController.js:343-364](file://backend/controllers/expenseController.js#L343-L364)
- [Expense.js:136-149](file://backend/models/Expense.js#L136-L149)