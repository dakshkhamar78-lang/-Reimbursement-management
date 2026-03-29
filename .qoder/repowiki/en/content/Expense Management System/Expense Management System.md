# Expense Management System

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [server.js](file://backend/server.js)
- [package.json](file://backend/package.json)
- [App.jsx](file://frontend/src/App.jsx)
- [Expense.js](file://backend/models/Expense.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [expenses.js](file://backend/routes/expenses.js)
- [ocrService.js](file://backend/services/ocrService.js)
- [constants.js](file://backend/config/constants.js)
- [currencyService.js](file://backend/services/currencyService.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
- [useExpenses.js](file://frontend/src/hooks/useExpenses.js)
- [auth.js](file://backend/middleware/auth.js)
- [index.js](file://backend/routes/index.js)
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
This document explains the complete expense lifecycle of a modern reimbursement system built with a React frontend and Node.js/Express backend. It covers expense creation, receipt upload and OCR processing, multi-currency support with real-time exchange rates, and approval chain logic. Practical examples demonstrate submission, receipt processing, and currency conversion, along with guidance for extending categories and customizing validation rules.

## Project Structure
The system follows a layered architecture:
- Frontend (React): Handles user interactions, forms, and state management.
- Backend (Express): Provides REST APIs, business logic, and integrates external services.
- Database (MongoDB): Stores users, companies, expenses, approval flows, and related entities.
- External Services: Tesseract.js for OCR and exchangerate-api.com for currency conversion.

```mermaid
graph TB
FE["Frontend (React)"] --> BE["Backend (Express)"]
BE --> DB["MongoDB"]
BE --> OCR["Tesseract.js (OCR)"]
BE --> CUR["exchangerate-api.com (Currency)"]
FE --> BE
```

**Diagram sources**
- [server.js:1-80](file://backend/server.js#L1-L80)
- [package.json:22-38](file://backend/package.json#L22-L38)
- [README.md:26-41](file://README.md#L26-L41)

**Section sources**
- [README.md:43-69](file://README.md#L43-L69)
- [server.js:1-80](file://backend/server.js#L1-L80)
- [package.json:22-38](file://backend/package.json#L22-L38)

## Core Components
- Expense Model: Defines expense schema, approval chain, and helper methods for status tracking.
- Expense Controller: Implements CRUD operations, receipt upload, and category retrieval.
- Routes: Exposes REST endpoints with validation and authentication.
- OCR Service: Processes receipt images and extracts merchant, date, and total.
- Currency Service: Fetches exchange rates and converts amounts.
- Approval Flow Model and Engine: Manages configurable multi-level approval workflows.
- Frontend Pages and Hooks: Provide the user interface for submitting expenses and managing state.

**Section sources**
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [ocrService.js:1-179](file://backend/services/ocrService.js#L1-L179)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)

## Architecture Overview
The system enforces JWT-based authentication and role-based access control. Requests flow from the frontend to backend routes, validated and protected by middleware. Controllers delegate business logic to services for OCR and currency conversion, and to the approval engine for workflow orchestration.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "Frontend"
participant RT as "Routes"
participant CT as "Expense Controller"
participant SV as "Services"
participant DB as "MongoDB"
U->>FE : "Open Submit Expense"
FE->>RT : "POST /api/expenses"
RT->>CT : "createExpense()"
CT->>SV : "convertAmount()"
SV->>DB : "Save Expense (converted)"
CT-->>FE : "201 Created"
FE->>RT : "POST /api/expenses/ : id/receipt"
RT->>CT : "uploadReceipt()"
CT->>SV : "processReceipt()"
SV-->>CT : "OCR Data"
CT->>DB : "Update Expense with receipt"
CT-->>FE : "200 OK"
```

**Diagram sources**
- [expenses.js:18-27](file://backend/routes/expenses.js#L18-L27)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)
- [Expense.js:26-96](file://backend/models/Expense.js#L26-L96)

## Detailed Component Analysis

### Expense Creation Workflow
- Endpoint: POST /api/expenses
- Validation: Amount must be positive, currency must be 3-letter ISO code, category and description are required, date must be valid.
- Behavior:
  - Fetch company currency and convert submitted amount if needed.
  - Persist expense in company currency.
  - Initialize approval chain based on configured workflows.
  - Return auto-approval status and initialization result.

```mermaid
flowchart TD
Start(["Create Expense"]) --> Validate["Validate Input"]
Validate --> Valid{"Valid?"}
Valid --> |No| Error["Return 400 with errors"]
Valid --> |Yes| FetchComp["Fetch Company"]
FetchComp --> SameCur{"Same currency?"}
SameCur --> |Yes| Save["Save Expense (no conversion)"]
SameCur --> |No| Convert["Convert Amount"]
Convert --> Save
Save --> InitFlow["Initialize Approval Chain"]
InitFlow --> Done(["Return Created Expense"])
```

**Diagram sources**
- [expenses.js:9-15](file://backend/routes/expenses.js#L9-L15)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)

**Section sources**
- [expenses.js:18-24](file://backend/routes/expenses.js#L18-L24)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [auth.js:6-48](file://backend/middleware/auth.js#L6-L48)

### Receipt Upload and OCR Processing
- Endpoint: POST /api/expenses/:id/receipt
- File handling: Accepts JPEG, PNG, PDF up to 5MB.
- OCR pipeline:
  - Initialize Tesseract worker (English language).
  - Recognize text and parse merchant, date, total, and line items.
  - Store OCR metadata and raw text confidence.
  - Attach receipt reference to expense.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant RT as "Routes"
participant CT as "Expense Controller"
participant OCR as "OCR Service"
participant FS as "Filesystem"
participant DB as "MongoDB"
FE->>RT : "Upload receipt"
RT->>CT : "uploadReceipt()"
CT->>FS : "Save file"
CT->>OCR : "processReceipt(path)"
OCR-->>CT : "Parsed OCR Data"
CT->>DB : "Update expense.receipts"
CT-->>FE : "Success with OCR data"
```

**Diagram sources**
- [expenses.js](file://backend/routes/expenses.js#L27)
- [expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

**Section sources**
- [expenseController.js:11-41](file://backend/controllers/expenseController.js#L11-L41)
- [ocrService.js:17-179](file://backend/services/ocrService.js#L17-L179)

### Multi-Currency Support and Exchange Rates
- Supported currencies: USD, EUR, GBP, JPY, CAD, AUD, INR.
- Conversion logic:
  - Fetch latest conversion rate from exchangerate-api.com using cached keys.
  - Cache rates for 1 hour; fetch supported currencies list with 24-hour cache.
  - Convert submitted amount to company currency and persist both converted and original values.

```mermaid
flowchart TD
A["User submits expense in foreign currency"] --> B["Fetch company currency"]
B --> C{"Same as company?"}
C --> |Yes| D["Use original amount"]
C --> |No| E["Get conversion rate (cached)"]
E --> F["Compute converted amount"]
F --> G["Persist converted + original"]
```

**Diagram sources**
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)

**Section sources**
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)
- [currencyService.js:12-98](file://backend/services/currencyService.js#L12-L98)
- [expenseController.js:72-82](file://backend/controllers/expenseController.js#L72-L82)

### Expense Status Tracking and Approval Chain
- Expense statuses: pending, approved, rejected, needs_revision.
- Approval chain items track approver, level, status, comments, and decision timestamps.
- Approval engine supports:
  - Sequential and parallel levels.
  - Percentage thresholds for parallel approvals.
  - Conditional flows based on amount/category.
  - Automatic assignment of approvers or specific users per level.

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
+findMatchingFlow(companyId, expense)
}
class ApprovalEngineService {
+initializeApprovalChain(expense, flow)
+processDecision(expenseId, approverId, decision, comments)
+checkPercentageThreshold(expense, level, percentage)
+getPendingApprovals(userId)
+getApprovalHistory(expenseId)
}
Expense --> ApprovalFlow : "references"
ApprovalEngineService --> Expense : "manages"
ApprovalEngineService --> ApprovalFlow : "evaluates"
```

**Diagram sources**
- [Expense.js:46-200](file://backend/models/Expense.js#L46-L200)
- [ApprovalFlow.js:46-161](file://backend/models/ApprovalFlow.js#L46-L161)
- [approvalEngineService.js:7-305](file://backend/services/approvalEngineService.js#L7-L305)

**Section sources**
- [Expense.js:7-200](file://backend/models/Expense.js#L7-L200)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)

### Frontend Expense Submission Flow
- Page: SubmitExpense.jsx
- Behavior:
  - Collects description, amount, category, date, optional notes.
  - Creates expense via controller, then optionally uploads receipt.
  - Navigates to the expenses list upon completion.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "SubmitExpense.jsx"
participant HK as "useExpenses hook"
participant RT as "Routes"
participant CT as "Expense Controller"
U->>FE : "Fill form"
FE->>HK : "createExpense(data)"
HK->>RT : "POST /api/expenses"
RT->>CT : "createExpense()"
CT-->>HK : "Created expense"
FE->>HK : "uploadReceipt(id, file)"
HK->>RT : "POST /api/expenses/ : id/receipt"
RT->>CT : "uploadReceipt()"
CT-->>FE : "Success"
FE-->>U : "Redirect to /expenses"
```

**Diagram sources**
- [SubmitExpense.jsx:51-82](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L51-L82)
- [useExpenses.js:7-69](file://frontend/src/hooks/useExpenses.js#L7-L69)
- [expenses.js:24-27](file://backend/routes/expenses.js#L24-L27)

**Section sources**
- [SubmitExpense.jsx:1-224](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L224)
- [useExpenses.js:1-72](file://frontend/src/hooks/useExpenses.js#L1-L72)

## Dependency Analysis
- Backend dependencies include Express, Mongoose, Tesseract.js, axios, and rate-limiting/security middleware.
- Frontend uses React Router, custom hooks, and state stores to manage expense operations.

```mermaid
graph TB
subgraph "Backend"
EX["Express"] --> MO["Mongoose"]
EX --> AX["Axios"]
EX --> TJ["Tesseract.js"]
EX --> RL["Rate Limit"]
EX --> HM["Helmet"]
end
subgraph "Frontend"
RR["React Router"] --> ZS["Zustand Stores"]
RR --> RH["React Hook Form + Zod"]
end
```

**Diagram sources**
- [package.json:22-38](file://backend/package.json#L22-L38)
- [README.md:84-92](file://README.md#L84-L92)

**Section sources**
- [package.json:22-38](file://backend/package.json#L22-L38)
- [README.md:71-92](file://README.md#L71-L92)

## Performance Considerations
- Backend:
  - Database indexing on frequently queried fields (company, status, category, date).
  - Query projection and lean queries for read-heavy operations.
  - Cursor-based pagination and compression middleware.
  - Rate limiting and security headers.
- Frontend:
  - Lazy loading of pages and memoization of computed values.
  - Image compression before upload to reduce OCR processing overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- OCR Accuracy Problems:
  - Ensure receipt images are clear, well-lit, and not skewed.
  - Prefer JPEG/PNG over low-quality PDFs.
  - Review OCR confidence scores and manually adjust expense details if needed.
- Image Upload Failures:
  - Confirm file type is allowed (JPEG, PNG, PDF) and under 5MB.
  - Check filesystem write permissions for uploads directory.
- Currency Conversion Errors:
  - Verify EXCHANGE_RATE_API_KEY is configured.
  - Retry if external API is temporarily unavailable; cached rates may be used.
- Approval Chain Issues:
  - Confirm approval flows are active and properly configured.
  - Ensure approvers exist for required roles or specify individual approvers.

**Section sources**
- [expenseController.js:11-41](file://backend/controllers/expenseController.js#L11-L41)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)
- [currencyService.js:26-44](file://backend/services/currencyService.js#L26-L44)
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)

## Conclusion
The system provides a robust foundation for the complete expense lifecycle, integrating OCR-driven receipt processing, multi-currency conversion, and flexible approval workflows. The modular backend and reactive frontend enable straightforward extension and customization for diverse organizational needs.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Examples

- Example: Expense Submission
  - Steps:
    - Fill out description, amount, category, and date.
    - Optionally attach a receipt.
    - Submit; the system creates the expense and initializes approvals.
  - Outcome: Expense appears in the user’s list with initial status and approval progress.

- Example: Receipt Processing
  - Steps:
    - Upload a clear image of the receipt.
    - OCR extracts merchant, date, and total.
    - Review and update expense details if needed.
  - Outcome: Receipt stored with OCR metadata for auditability.

- Example: Currency Conversion
  - Steps:
    - Submit expense in a foreign currency.
    - System fetches latest exchange rate and converts to company currency.
    - Both converted and original values are persisted.
  - Outcome: Consistent company-wide accounting in base currency.

**Section sources**
- [SubmitExpense.jsx:51-82](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L51-L82)
- [expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)

### Extending Expense Categories and Validation Rules
- Extend Categories:
  - Add new categories to the predefined list in constants.
  - Update frontend category dropdown to include new values.
- Customize Validation:
  - Adjust route-level validations for amount, currency, description length, and date format.
  - Introduce additional business rules in the controller or services.

**Section sources**
- [constants.js:56-72](file://backend/config/constants.js#L56-L72)
- [expenses.js:9-15](file://backend/routes/expenses.js#L9-L15)
- [SubmitExpense.jsx:8-17](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L8-L17)