# Expense Model

<cite>
**Referenced Files in This Document**
- [Expense.js](file://backend/models/Expense.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [User.js](file://backend/models/User.js)
- [Company.js](file://backend/models/Company.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [Role.js](file://backend/models/Role.js)
- [constants.js](file://backend/config/constants.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ocrService.js](file://backend/services/ocrService.js)
- [currencyService.js](file://backend/services/currencyService.js)
- [expenses.js](file://backend/routes/expenses.js)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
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
This document provides comprehensive data model documentation for the Expense model, focusing on expense lifecycle management, status tracking, and approval workflows. It details the complete expense schema including amount, currency, category, receipt data, and approval chain fields. The document explains the status enumeration system, transition rules, multi-level approval dependency structure, manager assignment logic, and conditional processing rules. It also covers receipt storage mechanisms, OCR integration points, currency conversion handling, and the ExpenseAnalytics embedded document for performance tracking and reporting. Validation rules, amount constraints, and audit trail requirements are addressed, along with the relationships between Expense, User, and Company models.

## Project Structure
The Expense model is part of a larger reimbursement management system with clear separation of concerns across models, controllers, services, and routes. The backend follows a layered architecture with MongoDB Mongoose models, Express controllers, service layer implementations, and route definitions.

```mermaid
graph TB
subgraph "Backend Layer"
Models["Models<br/>Expense, User, Company,<br/>ApprovalFlow, ExpenseAnalytics"]
Controllers["Controllers<br/>expenseController"]
Services["Services<br/>approvalEngineService,<br/>ocrService, currencyService"]
Routes["Routes<br/>expenses.js"]
Config["Config<br/>constants.js"]
end
subgraph "Frontend Layer"
Components["Components<br/>SubmitExpense.jsx"]
end
Components --> Routes
Routes --> Controllers
Controllers --> Services
Controllers --> Models
Services --> Models
Models --> Config
```

**Diagram sources**
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [expenseController.js:1-375](file://backend/controllers/expenseController.js#L1-L375)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)

**Section sources**
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [constants.js:1-90](file://backend/config/constants.js#L1-L90)

## Core Components
The Expense model serves as the central entity for expense management, integrating with multiple subsystems for approval workflows, currency conversion, and analytics tracking.

### Expense Schema Overview
The Expense model defines a comprehensive schema with the following key components:

- **Financial Data**: Amount, currency, original amount, and conversion rate tracking
- **Expense Details**: Category, subcategory, description, and date
- **Approval Chain**: Multi-level approval tracking with status management
- **Receipt Management**: Structured receipt data with OCR integration
- **Metadata Tracking**: Geographic and device information for audit trails
- **Lifecycle Tracking**: Status transitions and timestamps

### Foreign Key Relationships
The Expense model maintains relationships with multiple entities through ObjectId references:
- User: Expense.userId (creator)
- Company: Expense.companyId (organization)
- ApprovalFlow: Expense.approvalFlowId (workflow definition)
- User: Expense.currentApproverId (current approver)

**Section sources**
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [Expense.js:47-62](file://backend/models/Expense.js#L47-L62)

## Architecture Overview
The expense management system follows a modular architecture with clear separation between data modeling, business logic, and presentation layers.

```mermaid
classDiagram
class Expense {
+ObjectId userId
+ObjectId companyId
+ObjectId approvalFlowId
+Number amount
+Number originalAmount
+String currency
+String category
+String subcategory
+String description
+Date date
+Array receipts
+String status
+ObjectId currentApproverId
+Array approvalChain
+Number conversionRate
+Date approvedAt
+Object metadata
+Date paidAt
+initializeApprovalChain(approvers)
+processDecision(approverId, decision, comments)
+findByCompanyAndStatus(companyId, status)
}
class Receipt {
+String imageUrl
+Object ocrData
+Date uploadedAt
}
class ApprovalChainItem {
+ObjectId approverId
+Number level
+String status
+String comments
+Date decidedAt
}
class ApprovalFlow {
+ObjectId companyId
+String name
+String type
+Array levels
+Object triggers
+Boolean isActive
+Boolean isDefault
+matchesConditions(expense)
+getApproversForLevel(level)
+findMatchingFlow(companyId, expense)
}
class Level {
+Number level
+ObjectId approverRoleId
+ObjectId specificApproverId
+Number percentageRequired
+Object condition
}
Expense --> Receipt : "has many"
Expense --> ApprovalChainItem : "has many"
Expense --> ApprovalFlow : "references"
ApprovalFlow --> Level : "has many"
```

**Diagram sources**
- [Expense.js:4-44](file://backend/models/Expense.js#L4-L44)
- [Expense.js:22-44](file://backend/models/Expense.js#L22-L44)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [ApprovalFlow.js:4-44](file://backend/models/ApprovalFlow.js#L4-L44)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)

## Detailed Component Analysis

### Expense Lifecycle Management
The Expense model implements a comprehensive lifecycle management system with explicit status tracking and transition rules.

#### Status Enumeration System
The system defines four primary expense statuses:
- **PENDING**: Initial state after submission
- **APPROVED**: Successfully approved through all levels
- **REJECTED**: Rejected by approver(s)
- **NEEDS_REVISION**: Requires modification before re-submission

```mermaid
stateDiagram-v2
[*] --> PENDING
PENDING --> APPROVED : "All approvals complete"
PENDING --> REJECTED : "Rejected by approver"
PENDING --> NEEDS_REVISION : "Requires revision"
APPROVED --> PAID : "Payment processed"
REJECTED --> PENDING : "Resubmitted"
NEEDS_REVISION --> PENDING : "Resubmitted"
```

**Diagram sources**
- [constants.js:7-12](file://backend/config/constants.js#L7-L12)

#### Approval Chain Management
The approval chain implements a sophisticated multi-level approval system with support for sequential and parallel processing:

```mermaid
sequenceDiagram
participant User as "Employee"
participant Expense as "Expense Model"
participant Engine as "Approval Engine"
participant Flow as "Approval Flow"
participant Approver as "Approver"
User->>Expense : Create Expense
Expense->>Engine : initializeApprovalChain()
Engine->>Flow : findMatchingFlow()
Flow-->>Engine : Matching Flow
Engine->>Expense : Set approvalChain
Expense-->>User : Expense with pending status
loop Approval Process
Approver->>Expense : processDecision()
Expense->>Expense : Update approvalChainItem
alt Next approver exists
Expense->>Expense : Set currentApproverId
else All approvals complete
Expense->>Expense : Set status = APPROVED
end
end
```

**Diagram sources**
- [approvalEngineService.js:9-73](file://backend/services/approvalEngineService.js#L9-L73)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)

**Section sources**
- [Expense.js:97-102](file://backend/models/Expense.js#L97-L102)
- [Expense.js:151-200](file://backend/models/Expense.js#L151-L200)
- [approvalEngineService.js:75-169](file://backend/services/approvalEngineService.js#L75-L169)

### Receipt Storage and OCR Integration
The receipt management system provides comprehensive document handling with automated data extraction capabilities.

#### Receipt Schema Structure
Each receipt contains structured data for processing and auditing:

| Field | Type | Description |
|-------|------|-------------|
| imageUrl | String | File path for stored receipt |
| ocrData | Object | Extracted data from OCR processing |
| uploadedAt | Date | Timestamp of upload |

#### OCR Processing Pipeline
The system integrates with Tesseract.js for intelligent receipt parsing:

```mermaid
flowchart TD
Upload["Receipt Upload"] --> Validate["Validate File Type<br/>(JPEG, PNG, PDF)"]
Validate --> Store["Store File Locally"]
Store --> Process["OCR Processing"]
Process --> Extract["Extract Text Data"]
Extract --> Parse["Parse Merchant, Date, Total"]
Parse --> StoreData["Store OCR Data"]
StoreData --> UpdateExpense["Update Expense Receipt"]
UpdateExpense --> Complete["Processing Complete"]
Validate --> |Invalid| Error["Return Error"]
```

**Diagram sources**
- [expenseController.js:26-40](file://backend/controllers/expenseController.js#L26-L40)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)

**Section sources**
- [Expense.js:4-20](file://backend/models/Expense.js#L4-L20)
- [expenseController.js:257-298](file://backend/controllers/expenseController.js#L257-L298)
- [ocrService.js:46-179](file://backend/services/ocrService.js#L46-L179)

### Currency Conversion and Financial Tracking
The system provides robust currency handling with automatic conversion and tracking capabilities.

#### Currency Conversion Process
The currency service handles real-time conversion with caching for performance:

```mermaid
flowchart TD
Input["Expense Submission"] --> CheckCurrency{"Same as Company Currency?"}
CheckCurrency --> |Yes| Skip["Skip Conversion"]
CheckCurrency --> |No| GetRate["Get Conversion Rate"]
GetRate --> CacheCheck{"Rate Cached?"}
CacheCheck --> |Yes| UseCache["Use Cached Rate"]
CacheCheck --> |No| FetchAPI["Fetch from Exchange API"]
FetchAPI --> Cache["Cache Rate (1 hour)"]
UseCache --> Convert["Convert Amount"]
Skip --> Convert
Convert --> Store["Store Converted Amount"]
Store --> Complete["Processing Complete"]
```

**Diagram sources**
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)
- [expenseController.js:72-82](file://backend/controllers/expenseController.js#L72-L82)

**Section sources**
- [Expense.js:63-112](file://backend/models/Expense.js#L63-L112)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [Company.js:10-15](file://backend/models/Company.js#L10-L15)

### ExpenseAnalytics Embedded Document
The ExpenseAnalytics model provides comprehensive performance tracking and reporting capabilities.

#### Analytics Schema Structure
The analytics system tracks multiple dimensions for insights:

| Category | Fields | Purpose |
|----------|---------|---------|
| Financial | totalAmount, totalExpenses, averageAmount, medianAmount | Revenue and spending metrics |
| Categorization | byCategory (Travel, Meals, Equipment, etc.) | Spending distribution |
| Status Tracking | byStatus (pending, approved, rejected, needs_revision) | Workflow performance |
| Department Analysis | byDepartment (Sales, Engineering, etc.) | Organizational insights |

**Section sources**
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)
- [ExpenseAnalytics.js:64-112](file://backend/models/ExpenseAnalytics.js#L64-L112)

### Validation Rules and Constraints
The system implements comprehensive validation at multiple levels:

#### Backend Validation (Mongoose)
- Amount: Required, minimum 0
- Currency: Required, 3-character uppercase
- Category: Required, trimmed
- Description: Required, minimum 10 characters
- Date: Required, valid ISO format

#### Frontend Validation
- File size limit: 5MB
- File type restrictions: JPEG, PNG, PDF
- Form field validation with real-time feedback

**Section sources**
- [Expense.js:63-95](file://backend/models/Expense.js#L63-L95)
- [expenses.js:9-15](file://backend/routes/expenses.js#L9-L15)
- [SubmitExpense.jsx:42-49](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L42-L49)

## Dependency Analysis

### Model Relationships
The Expense model participates in several critical relationships within the system:

```mermaid
erDiagram
USER {
ObjectId _id PK
String email UK
String firstName
String lastName
ObjectId companyId FK
ObjectId managerId FK
}
COMPANY {
ObjectId _id PK
String name
String currency
String country
}
APPROVAL_FLOW {
ObjectId _id PK
ObjectId companyId FK
String name
String type
Boolean isActive
Boolean isDefault
}
ROLE {
ObjectId _id PK
ObjectId companyId FK
String name
Number approvalLevel
}
EXPENSE {
ObjectId _id PK
ObjectId userId FK
ObjectId companyId FK
ObjectId approvalFlowId FK
Number amount
String currency
String category
String status
Date createdAt
Date updatedAt
}
USER ||--o{ EXPENSE : creates
COMPANY ||--o{ EXPENSE : contains
APPROVAL_FLOW ||--o{ EXPENSE : defines
ROLE ||--o{ USER : has
USER ||--o{ USER : manages
```

**Diagram sources**
- [Expense.js:47-62](file://backend/models/Expense.js#L47-L62)
- [User.js:37-45](file://backend/models/User.js#L37-L45)
- [Company.js:4-20](file://backend/models/Company.js#L4-L20)
- [Role.js:3-35](file://backend/models/Role.js#L3-L35)

### Approval Flow Dependencies
The approval system depends on multiple interconnected models:

- **ApprovalFlow**: Defines workflow structure and conditions
- **Role**: Provides role-based approver assignments
- **User**: Contains approver information and permissions
- **Expense**: Triggers and executes approval processes

**Section sources**
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Role.js:10-35](file://backend/models/Role.js#L10-L35)
- [User.js:37-45](file://backend/models/User.js#L37-L45)

## Performance Considerations
The system implements several performance optimization strategies:

### Database Indexing Strategy
- Compound indexes for efficient querying by company and status
- Text indexes for category filtering
- Timestamp-based sorting for recent expenses
- Geographic indexing for location-based queries

### Caching Mechanisms
- Currency conversion rates cached for 1 hour
- Supported currencies cached for 24 hours
- Automatic cache invalidation on updates

### Asynchronous Processing
- OCR processing handled asynchronously
- Approval notifications sent via background jobs
- Analytics aggregation performed offline

## Troubleshooting Guide

### Common Issues and Solutions

#### Expense Creation Failures
- **Symptom**: Expense creation returns validation errors
- **Causes**: Missing required fields, invalid amount, unsupported currency
- **Solution**: Verify form validation, check currency codes, ensure amount > 0

#### Approval Process Issues
- **Symptom**: Approval chain not initializing correctly
- **Causes**: Missing approval flow configuration, invalid approver assignments
- **Solution**: Verify approval flow setup, check user role assignments

#### Receipt Upload Problems
- **Symptom**: Receipt upload fails or OCR processing errors
- **Causes**: File format not supported, file too large, OCR service unavailable
- **Solution**: Check file constraints, verify OCR service health, retry operation

#### Currency Conversion Errors
- **Symptom**: Currency conversion fails or returns incorrect rates
- **Causes**: Exchange rate API unavailable, invalid currency codes
- **Solution**: Check API connectivity, verify currency codes, review cache status

**Section sources**
- [expenseController.js:42-119](file://backend/controllers/expenseController.js#L42-L119)
- [approvalEngineService.js:7-73](file://backend/services/approvalEngineService.js#L7-L73)
- [ocrService.js:17-44](file://backend/services/ocrService.js#L17-L44)
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)

## Conclusion
The Expense model provides a comprehensive foundation for expense management with robust lifecycle tracking, approval workflows, and analytics capabilities. The modular architecture ensures scalability and maintainability while the extensive validation and error handling provide reliability. The integration with OCR, currency conversion, and approval systems creates a complete solution for modern expense management needs. Future enhancements could include additional approval patterns, enhanced analytics capabilities, and expanded integration points with accounting systems.