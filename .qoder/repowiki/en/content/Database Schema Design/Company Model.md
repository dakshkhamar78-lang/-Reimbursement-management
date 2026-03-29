# Company Model

<cite>
**Referenced Files in This Document**
- [Company.js](file://backend/models/Company.js)
- [companyController.js](file://backend/controllers/companyController.js)
- [companies.js](file://backend/routes/companies.js)
- [User.js](file://backend/models/User.js)
- [Expense.js](file://backend/models/Expense.js)
- [ApprovalFlow.js](file://backend/models/ApprovalFlow.js)
- [constants.js](file://backend/config/constants.js)
- [Role.js](file://backend/models/Role.js)
- [currencyService.js](file://backend/services/currencyService.js)
- [auth.js](file://backend/middleware/auth.js)
- [approvalEngineService.js](file://backend/services/approvalEngineService.js)
- [ExpenseAnalytics.js](file://backend/models/ExpenseAnalytics.js)
- [companyService.js](file://frontend/src/services/companyService.js)
- [useCompanyStore.js](file://frontend/src/store/useCompanyStore.js)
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
This document provides comprehensive data model documentation for the Company model, focusing on organizational structure, settings management, and multi-tenant architecture. The Company model serves as the foundational entity for multi-tenant isolation, defining organizational boundaries and governing company-wide configurations. It integrates closely with User and Expense models through company associations, manages approval flow defaults, spending limits, and policy configurations, and provides mechanisms for currency conversion, tax calculations, and regional compliance requirements.

## Project Structure
The Company model is part of a larger backend architecture built with Node.js, Express, and MongoDB/Mongoose. The structure follows a layered approach with models, controllers, routes, middleware, and services. The Company model interacts with User, Expense, and ApprovalFlow models to enforce multi-tenant boundaries and manage organizational workflows.

```mermaid
graph TB
subgraph "Backend Layer"
CompanyModel["Company Model<br/>Company.js"]
UserModel["User Model<br/>User.js"]
ExpenseModel["Expense Model<br/>Expense.js"]
ApprovalFlowModel["ApprovalFlow Model<br/>ApprovalFlow.js"]
RoleModel["Role Model<br/>Role.js"]
AnalyticsModel["ExpenseAnalytics Model<br/>ExpenseAnalytics.js"]
CompanyController["Company Controller<br/>companyController.js"]
AuthMiddleware["Auth Middleware<br/>auth.js"]
Routes["Companies Routes<br/>companies.js"]
CurrencyService["Currency Service<br/>currencyService.js"]
ApprovalEngineService["Approval Engine Service<br/>approvalEngineService.js"]
end
subgraph "Frontend Layer"
CompanyService["Company Service<br/>companyService.js"]
CompanyStore["Company Store<br/>useCompanyStore.js"]
end
Routes --> CompanyController
CompanyController --> CompanyModel
CompanyController --> UserModel
CompanyController --> RoleModel
CompanyController --> AuthMiddleware
CompanyModel --> UserModel
CompanyModel --> ApprovalFlowModel
CompanyModel --> RoleModel
ExpenseModel --> CompanyModel
ExpenseModel --> UserModel
ExpenseModel --> ApprovalFlowModel
ApprovalEngineService --> ExpenseModel
ApprovalEngineService --> ApprovalFlowModel
ApprovalEngineService --> UserModel
CurrencyService --> ExpenseModel
CompanyService --> Routes
CompanyStore --> CompanyService
```

**Diagram sources**
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [companies.js:1-18](file://backend/routes/companies.js#L1-L18)
- [auth.js:1-100](file://backend/middleware/auth.js#L1-L100)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)
- [companyService.js:1-34](file://frontend/src/services/companyService.js#L1-L34)
- [useCompanyStore.js:1-86](file://frontend/src/store/useCompanyStore.js#L1-L86)

**Section sources**
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [companies.js:1-18](file://backend/routes/companies.js#L1-L18)

## Core Components
The Company model defines the fundamental organizational structure and settings for multi-tenant isolation. It includes essential attributes for company identification, financial settings, operational configurations, and administrative controls.

### Company Schema Definition
The Company model implements a comprehensive schema with the following key components:

**Basic Information Fields:**
- `name`: Required string for company identification
- `country`: Required ISO country code with uppercase enforcement
- `logo`: Optional company logo URL

**Financial Settings:**
- `currency`: Three-letter currency code with default USD
- `subscription`: Plan management with expiration tracking

**Operational Settings:**
- `settings.defaultApprovalFlow`: Reference to default approval workflow
- `settings.autoApprovalLimit`: Threshold for automatic approval
- `settings.requireReceipts`: Compliance requirement toggle
- `settings.fiscalYearStart`: Accounting period start date
- `settings.taxRate`: Default tax percentage
- `settings.spendingLimits`: Hierarchical spending limits by role
- `settings.autoDetectCurrency`: Automatic currency detection flag

**Administrative Controls:**
- `isActive`: Organization activation/deactivation status
- `timestamps`: Automatic creation/update tracking

**Multi-Tenant Isolation:**
- Company ID references in related models ensure data partitioning
- Indexes optimize cross-model queries

**Section sources**
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [Company.js:77-88](file://backend/models/Company.js#L77-L88)

## Architecture Overview
The Company model participates in a sophisticated multi-tenant architecture that ensures complete data isolation between organizations while enabling shared infrastructure resources.

```mermaid
classDiagram
class Company {
+string name
+string country
+string currency
+string logo
+boolean isActive
+Subscription subscription
+Settings settings
+getMembers() User[]
+createWithAutoCurrency(name, countryCode) Company
}
class User {
+string email
+string firstName
+string lastName
+string role
+ObjectId companyId
+boolean isActive
+findByCompany(companyId) User[]
}
class Expense {
+Number amount
+Number originalAmount
+string currency
+string category
+string description
+Date date
+string status
+ObjectId companyId
+initializeApprovalChain(approvers) void
+processDecision(approverId, decision, comments) DecisionResult
}
class ApprovalFlow {
+string name
+string type
+Level[] levels
+boolean isActive
+boolean isDefault
+Triggers triggers
+findDefaultForCompany(companyId) ApprovalFlow
+findMatchingFlow(companyId, expense) ApprovalFlow
}
class Role {
+string name
+string description
+string[] permissions
+Number approvalLevel
+boolean isSystemRole
+createDefaultRoles(companyId) Role[]
}
class ExpenseAnalytics {
+ObjectId companyId
+Date date
+Number totalAmount
+Object byCategory
+Object byStatus
+aggregateDaily(companyId, startDate, endDate) DailyReport[]
}
Company "1" --> "*" User : "hasMany"
Company "1" --> "*" Expense : "hasMany"
Company "1" --> "*" ApprovalFlow : "hasMany"
Company "1" --> "*" Role : "hasMany"
Expense "1" --> "1" Company : "belongsTo"
User "1" --> "1" Company : "belongsTo"
Expense "1" --> "1" User : "belongsTo"
Expense "1" --> "1" ApprovalFlow : "belongsTo"
Role "1" --> "1" Company : "belongsTo"
ExpenseAnalytics "1" --> "1" Company : "belongsTo"
```

**Diagram sources**
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [User.js:5-71](file://backend/models/User.js#L5-L71)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)
- [Role.js:3-37](file://backend/models/Role.js#L3-L37)
- [ExpenseAnalytics.js:3-59](file://backend/models/ExpenseAnalytics.js#L3-L59)

The architecture enforces strict multi-tenant isolation through:
- Company ID embedded in all related documents
- Company-scoped indexes for efficient querying
- Role-based access control with company context
- Automatic data partitioning in database operations

## Detailed Component Analysis

### Company Model Implementation
The Company model provides robust functionality for organizational management and multi-tenant operations.

#### Schema Validation and Defaults
The schema implements comprehensive validation with sensible defaults:
- Required fields enforce data integrity
- Uppercase enforcement ensures consistency for country and currency codes
- Default values provide immediate usability
- Enumerated values restrict invalid configurations

#### Multi-Tenant Isolation Mechanisms
Company models serve as the primary isolation boundary:
- All related entities reference company ID
- Database queries automatically scope to company context
- Indexes optimize company-based filtering
- Authentication middleware validates company membership

#### Company Settings Management
The settings object provides granular control over organizational behavior:

```mermaid
flowchart TD
Start([Company Settings Update]) --> Validate["Validate Settings Object"]
Validate --> CheckDefaults{"Default Approval Flow?"}
CheckDefaults --> |Yes| ValidateRef["Validate ApprovalFlow Reference"]
CheckDefaults --> |No| SkipDefaults["Skip Validation"]
ValidateRef --> CheckLimits{"Spending Limits?"}
SkipDefaults --> CheckLimits
CheckLimits --> |Yes| ValidateLimits["Validate Role-Based Limits"]
CheckLimits --> |No| SkipLimits["Skip Validation"]
ValidateLimits --> CheckTax{"Tax Rate?"}
SkipLimits --> CheckTax
CheckTax --> |Yes| ValidateTax["Validate Tax Percentage"]
CheckTax --> |No| SkipTax["Skip Validation"]
ValidateTax --> CheckAuto{"Auto-Approval Limit?"}
SkipTax --> CheckAuto
CheckAuto --> |Yes| ValidateAuto["Validate Amount Threshold"]
CheckAuto --> |No| SkipAuto["Skip Validation"]
ValidateAuto --> Complete["Settings Updated Successfully"]
SkipAuto --> Complete
```

**Diagram sources**
- [Company.js:25-60](file://backend/models/Company.js#L25-L60)

**Section sources**
- [Company.js:4-75](file://backend/models/Company.js#L4-L75)
- [Company.js:80-96](file://backend/models/Company.js#L80-L96)

### User Association and Member Management
Company-user relationships form the foundation of organizational hierarchy and access control.

#### Member Retrieval and Filtering
The Company model provides methods for managing company members:
- Active member filtering ensures current employees only
- Password exclusion prevents sensitive data leakage
- Company population provides contextual information

#### Hierarchical Structure
User-company relationships support:
- Manager-employee hierarchies
- Department-based organization
- Role-based access control
- Approval authority delegation

**Section sources**
- [Company.js:90-96](file://backend/models/Company.js#L90-L96)
- [User.js:37-45](file://backend/models/User.js#L37-L45)

### Expense Integration and Approval Workflows
Company models integrate deeply with expense management and approval systems.

#### Approval Flow Configuration
Company-level approval flow defaults enable:
- Standardized approval processes across organizations
- Customizable approval chains per company
- Conditional approval routing based on policies
- Automatic approval thresholds for small expenses

#### Expense Processing Boundaries
Expense-company relationships establish:
- Reporting boundaries for financial analysis
- Compliance tracking per organization
- Spending limit enforcement
- Currency conversion and tax calculations

**Section sources**
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [ApprovalFlow.js:46-83](file://backend/models/ApprovalFlow.js#L46-L83)

### Currency Management and Regional Compliance
The Company model coordinates with currency services for international operations.

#### Automatic Currency Detection
Company creation supports automatic currency assignment:
- Country-to-currency mapping
- Default USD fallback for unsupported regions
- Consistent financial reporting standards

#### Currency Conversion Integration
Expense processing integrates with currency services:
- Real-time exchange rate fetching
- Cached rate optimization
- Multi-currency expense tracking
- Automated conversion calculations

**Section sources**
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)

### Administrative Functions and Access Control
Company controllers provide comprehensive administrative capabilities.

#### Role-Based Access Control
Routes implement multi-layered authorization:
- Authentication middleware validates tokens
- Role-based authorization restricts access
- Permission-based checks for sensitive operations
- Company-scoped operations prevent cross-tenant access

#### Company Management Operations
Administrative functions include:
- Company profile updates
- Member invitation workflows
- Role management and permissions
- Settings customization

**Section sources**
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [auth.js:50-74](file://backend/middleware/auth.js#L50-L74)

## Dependency Analysis

```mermaid
graph LR
subgraph "Company Dependencies"
CompanyModel["Company Model"]
CompanyController["Company Controller"]
CompaniesRoute["Companies Route"]
end
subgraph "Related Models"
UserModel["User Model"]
ExpenseModel["Expense Model"]
ApprovalFlowModel["ApprovalFlow Model"]
RoleModel["Role Model"]
AnalyticsModel["ExpenseAnalytics Model"]
end
subgraph "Services"
CurrencyService["Currency Service"]
ApprovalEngineService["Approval Engine Service"]
end
subgraph "External Systems"
ExchangeAPI["Exchange Rate API"]
AuthMiddleware["JWT Authentication"]
end
CompanyController --> CompanyModel
CompanyController --> UserModel
CompanyController --> RoleModel
CompaniesRoute --> CompanyController
CompanyModel --> UserModel
CompanyModel --> ApprovalFlowModel
CompanyModel --> RoleModel
ExpenseModel --> CompanyModel
ExpenseModel --> UserModel
ExpenseModel --> ApprovalFlowModel
ApprovalEngineService --> ExpenseModel
ApprovalEngineService --> ApprovalFlowModel
CurrencyService --> ExchangeAPI
CompanyController --> AuthMiddleware
```

**Diagram sources**
- [Company.js:1-101](file://backend/models/Company.js#L1-L101)
- [User.js:1-105](file://backend/models/User.js#L1-L105)
- [Expense.js:1-212](file://backend/models/Expense.js#L1-L212)
- [ApprovalFlow.js:1-166](file://backend/models/ApprovalFlow.js#L1-L166)
- [Role.js:1-108](file://backend/models/Role.js#L1-L108)
- [companyController.js:1-144](file://backend/controllers/companyController.js#L1-L144)
- [companies.js:1-18](file://backend/routes/companies.js#L1-L18)
- [currencyService.js:1-98](file://backend/services/currencyService.js#L1-L98)
- [approvalEngineService.js:1-305](file://backend/services/approvalEngineService.js#L1-L305)

### Cross-Model Dependencies
The Company model influences multiple subsystems:

**Direct Dependencies:**
- User model for member management
- Expense model for transaction tracking
- ApprovalFlow model for workflow governance
- Role model for permission management

**Indirect Dependencies:**
- CurrencyService for financial calculations
- ApprovalEngineService for workflow processing
- ExpenseAnalytics for reporting aggregation

**Section sources**
- [Company.js:25-30](file://backend/models/Company.js#L25-L30)
- [User.js:37-40](file://backend/models/User.js#L37-L40)
- [Expense.js:53-56](file://backend/models/Expense.js#L53-L56)

## Performance Considerations

### Database Indexing Strategy
The Company model implements strategic indexing for optimal performance:

**Primary Indexes:**
- Country and currency compound index for geographic queries
- Company ID indexes in related models for fast filtering
- Role-based user indexing for hierarchical queries

**Query Optimization:**
- Company-scoped queries minimize cross-tenant data scanning
- Population operations optimized through selective field projection
- Aggregation pipelines leverage indexed fields for analytics

### Caching and External Integrations
Performance enhancements include:

**Currency Rate Caching:**
- 1-hour cache for exchange rates reduces external API calls
- Fallback to cached rates during network failures
- Batch rate requests for improved throughput

**Memory Optimization:**
- Password field exclusion in member queries
- Selective field projection in company operations
- Efficient aggregation queries for analytics

### Scalability Patterns
Multi-tenant architecture supports horizontal scaling:

**Data Partitioning:**
- Company ID as primary partition key
- Geographic clustering for regional compliance
- Query patterns optimized for single-tenant operations

**Service Isolation:**
- Independent company workflows
- Parallel processing of company-specific operations
- Resource allocation per company boundaries

## Troubleshooting Guide

### Common Issues and Solutions

**Company Creation Failures:**
- Verify required fields: name, country, currency
- Check country code validity against supported regions
- Ensure unique company names per tenant context

**Member Management Problems:**
- Confirm user belongs to correct company ID
- Verify active status filters for current employees only
- Check role assignments for appropriate permissions

**Approval Workflow Issues:**
- Validate approval flow references in company settings
- Ensure approval levels match organizational hierarchy
- Check spending limits alignment with company policies

**Currency Conversion Errors:**
- Verify exchange rate API key configuration
- Check currency codes against supported list
- Monitor cache expiration for stale rates

**Section sources**
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [companyController.js:75-102](file://backend/controllers/companyController.js#L75-L102)
- [currencyService.js:26-44](file://backend/services/currencyService.js#L26-L44)

### Error Handling Patterns
The system implements comprehensive error handling:

**Validation Errors:**
- Field-specific validation messages
- Type coercion for numeric values
- Enum validation for controlled values

**Authorization Errors:**
- Role-based access denied responses
- Permission verification for sensitive operations
- Company membership validation

**Integration Errors:**
- External API failure handling
- Graceful degradation for service outages
- Retry mechanisms for transient failures

## Conclusion
The Company model serves as the cornerstone of a sophisticated multi-tenant reimbursement management system. Its comprehensive schema design, robust validation mechanisms, and deep integration with User, Expense, and ApprovalFlow models establishes strong organizational boundaries while enabling flexible configuration and scalable operations. The model's support for currency management, approval workflows, and administrative controls makes it suitable for enterprise-scale deployments with complex organizational structures and compliance requirements.

The implementation demonstrates best practices in multi-tenant architecture, including proper data isolation, efficient indexing strategies, and comprehensive error handling. The integration with external services like currency APIs and the provision of extensive configuration options position the Company model to support diverse business requirements across different industries and regulatory environments.