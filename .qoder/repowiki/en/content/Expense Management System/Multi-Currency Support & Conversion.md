# Multi-Currency Support & Conversion

<cite>
**Referenced Files in This Document**
- [currencyService.js](file://backend/services/currencyService.js)
- [constants.js](file://backend/config/constants.js)
- [Company.js](file://backend/models/Company.js)
- [Expense.js](file://backend/models/Expense.js)
- [expenseController.js](file://backend/controllers/expenseController.js)
- [authController.js](file://backend/controllers/authController.js)
- [expenses.js](file://backend/routes/expenses.js)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
- [companyService.js](file://frontend/src/services/companyService.js)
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
This document explains the multi-currency support system for real-time currency conversion and company-level currency standardization. It covers how exchange rates are retrieved from a third-party API, how conversion results are cached, how company currency is configured and enforced, and how amounts are normalized when employees submit expenses. It also documents validation rules, supported currency codes, conversion accuracy considerations, failure handling, fallback scenarios, and guidance for extending the system with new currencies and customizing conversion logic.

## Project Structure
The multi-currency system spans backend services, models, controllers, and routes, with light frontend integration for submitting expenses. The backend encapsulates currency conversion logic and enforces company currency standards during expense creation.

```mermaid
graph TB
subgraph "Frontend"
FE_Submit["SubmitExpense.jsx<br/>Default currency 'USD'"]
end
subgraph "Backend"
Route_Exp["expenses.js<br/>Validation & Routing"]
Ctrl_Exp["expenseController.js<br/>Create Expense"]
Model_Exp["Expense.js<br/>Stores standardized amounts"]
Model_Company["Company.js<br/>Company currency setting"]
Svc_Currency["currencyService.js<br/>Exchange rates & caching"]
Cfg_Consts["constants.js<br/>Currencies & mappings"]
end
FE_Submit --> Route_Exp
Route_Exp --> Ctrl_Exp
Ctrl_Exp --> Model_Company
Ctrl_Exp --> Svc_Currency
Ctrl_Exp --> Model_Exp
Svc_Currency --> Cfg_Consts
```

**Diagram sources**
- [expenses.js:1-30](file://backend/routes/expresses.js#L1-L30)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [Company.js:4-25](file://backend/models/Company.js#L4-L25)
- [currencyService.js:4-10](file://backend/services/currencyService.js#L4-L10)
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)

**Section sources**
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [Expense.js:46-128](file://backend/models/Expense.js#L46-L128)
- [Company.js:4-25](file://backend/models/Company.js#L4-L25)
- [currencyService.js:4-10](file://backend/services/currencyService.js#L4-L10)
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)

## Core Components
- Currency service: Retrieves exchange rates from a third-party API, caches them, and converts amounts with rounding to two decimal places.
- Company model: Defines company currency, country, and settings including automatic currency detection.
- Expense model: Stores amounts in the company’s standardized currency after conversion.
- Expense controller: Enforces company currency standardization during expense creation and delegates conversion to the currency service.
- Constants: Declares supported currencies and country-to-currency mappings.

Key responsibilities:
- Real-time conversion: Uses latest exchange rates for conversions.
- Standardization: Converts submitted amounts to the company’s currency.
- Validation: Validates currency codes and amounts.
- Caching: Minimizes API calls with short-term and long-term caches.

**Section sources**
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)
- [Company.js:10-15](file://backend/models/Company.js#L10-L15)
- [Expense.js:63-76](file://backend/models/Expense.js#L63-L76)
- [expenseController.js:72-82](file://backend/controllers/expenseController.js#L72-L82)
- [constants.js:32-54](file://backend/config/constants.js#L32-L54)

## Architecture Overview
The system integrates frontend submission, backend validation, company currency enforcement, and real-time exchange rate conversion.

```mermaid
sequenceDiagram
participant FE as "Frontend SubmitExpense.jsx"
participant RT as "expenses.js"
participant CTRL as "expenseController.js"
participant CMP as "Company.js"
participant CUR as "currencyService.js"
participant API as "Exchange Rate API"
participant EXP as "Expense.js"
FE->>RT : POST /expenses (amount, currency, category, description, date)
RT->>CTRL : createExpense()
CTRL->>CMP : Load company by user.companyId
CMP-->>CTRL : company { currency, country }
CTRL->>CUR : convertAmount(amount, fromCurrency, companyCurrency)
CUR->>API : GET latest/{fromCurrency}
API-->>CUR : conversion_rates
CUR-->>CTRL : {convertedAmount, rate}
CTRL->>EXP : Create expense with amount=convertedAmount, currency=companyCurrency
EXP-->>CTRL : Expense saved
CTRL-->>FE : 201 Created with standardized expense
```

**Diagram sources**
- [expenses.js:24](file://backend/routes/expenses.js#L24)
- [expenseController.js:45-119](file://backend/controllers/expenseController.js#L45-L119)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [currencyService.js:26-44](file://backend/services/currencyService.js#L26-L44)
- [Expense.js:86-97](file://backend/models/Expense.js#L86-L97)

## Detailed Component Analysis

### Currency Service
Responsibilities:
- Retrieve conversion rates for a given base currency.
- Cache individual conversion rates for one hour.
- Cache supported currencies for 24 hours.
- Convert amounts and return structured results with rounded values.
- Detect currency from country code with a fallback to USD.

Implementation highlights:
- Uses a third-party exchange rate API with an API key from environment variables.
- Short TTL for conversion rates to balance freshness and cost.
- Long TTL for supported currencies list to reduce repeated network calls.
- Converts amounts to company currency and rounds to two decimal places.

```mermaid
classDiagram
class CurrencyService {
+string baseURL
+string apiKey
+Map~string, number~ cache
+Map~string, number~ cacheExpiry
+constructor()
+getConversionRate(fromCurrency, toCurrency) Promise<number>
+convertAmount(amount, fromCurrency, toCurrency) Promise<object>
+detectCurrency(countryCode) string
+getSupportedCurrencies() Promise<string[]>
+clearCache() void
}
```

**Diagram sources**
- [currencyService.js:4-95](file://backend/services/currencyService.js#L4-L95)

**Section sources**
- [currencyService.js:12-56](file://backend/services/currencyService.js#L12-L56)
- [currencyService.js:64-88](file://backend/services/currencyService.js#L64-L88)

### Company-Level Currency Configuration
- Company currency is required and defaults to USD.
- Country is required and influences automatic currency detection.
- Automatic currency detection uses a predefined mapping from country codes to currencies.
- Company settings include a flag to enable auto-detection of currency from country.

```mermaid
classDiagram
class Company {
+string name
+string currency
+string country
+settings.autoDetectCurrency boolean
+createWithAutoCurrency(name, countryCode) static
}
class constants {
+map COUNTRY_TO_CURRENCY
}
Company --> constants : "uses mapping"
```

**Diagram sources**
- [Company.js:4-25](file://backend/models/Company.js#L4-L25)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [constants.js:42-54](file://backend/config/constants.js#L42-L54)

**Section sources**
- [Company.js:10-15](file://backend/models/Company.js#L10-L15)
- [Company.js:56-59](file://backend/models/Company.js#L56-L59)
- [Company.js:80-88](file://backend/models/Company.js#L80-L88)
- [constants.js:42-54](file://backend/config/constants.js#L42-L54)

### Expense Creation and Amount Normalization
- On creation, the system loads the company and compares the submitted currency to the company currency.
- If different, it converts the amount using the currency service and stores:
  - amount: converted amount in company currency.
  - originalAmount: original amount (if provided).
  - currency: company currency.
  - conversionRate: the applied rate.
- The expense is then persisted and approval initialization proceeds.

```mermaid
flowchart TD
Start(["Create Expense"]) --> LoadCompany["Load company by user.companyId"]
LoadCompany --> Compare{"Currency == Company currency?"}
Compare --> |Yes| SaveDirect["Save expense with amount=amount, currency=companyCurrency"]
Compare --> |No| Convert["Convert via currencyService.convertAmount"]
Convert --> SaveConverted["Save expense with converted amount, currency=companyCurrency, conversionRate"]
SaveDirect --> Done(["Done"])
SaveConverted --> Done
```

**Diagram sources**
- [expenseController.js:61-97](file://backend/controllers/expenseController.js#L61-L97)
- [currencyService.js:46-56](file://backend/services/currencyService.js#L46-L56)
- [Expense.js:86-97](file://backend/models/Expense.js#L86-L97)

**Section sources**
- [expenseController.js:72-82](file://backend/controllers/expenseController.js#L72-L82)
- [Expense.js:108-111](file://backend/models/Expense.js#L108-L111)

### Currency Conversion API Integration
- Base URL and API key are loaded from environment variables.
- Conversion rate retrieval requests the latest rates for a base currency.
- Supported currencies list retrieval requests the latest rates for a reference currency and enumerates keys.

Failure handling:
- On API errors or invalid responses, conversion throws a descriptive error.
- Supported currencies fallback returns a curated list when the API fails.

**Section sources**
- [currencyService.js:6](file://backend/services/currencyService.js#L6)
- [currencyService.js:26-44](file://backend/services/currencyService.js#L26-L44)
- [currencyService.js:73-87](file://backend/services/currencyService.js#L73-L87)

### Exchange Rate Retrieval Mechanisms
- Conversion rate retrieval: Requests latest rates for the base currency and extracts the target rate.
- Supported currencies retrieval: Requests latest rates for a reference currency and enumerates available codes.

Caching strategies:
- Individual conversion rates cached for 1 hour.
- Supported currencies cached for 24 hours.

**Section sources**
- [currencyService.js:18-24](file://backend/services/currencyService.js#L18-L24)
- [currencyService.js:66-71](file://backend/services/currencyService.js#L66-L71)
- [currencyService.js:32-34](file://backend/services/currencyService.js#L32-L34)
- [currencyService.js:78-80](file://backend/services/currencyService.js#L78-L80)

### Conversion Accuracy and Rounding
- Converted amounts are rounded to two decimal places before being returned.
- This ensures consistent financial representation and simplifies reporting.

**Section sources**
- [currencyService.js:52](file://backend/services/currencyService.js#L52)

### Currency Validation Rules
- Currency codes must be three-character strings.
- Amounts must be numeric and greater than zero.
- Categories and descriptions meet minimum length requirements.
- Dates must be valid ISO dates.

**Section sources**
- [expenses.js:9-15](file://backend/routes/expenses.js#L9-L15)
- [Expense.js:63-76](file://backend/models/Expense.js#L63-L76)

### Supported Currency Codes
- The system defines a curated set of supported currencies.
- Country-to-currency mapping supports common regions.

**Section sources**
- [constants.js:32-40](file://backend/config/constants.js#L32-L40)
- [constants.js:42-54](file://backend/config/constants.js#L42-L54)

### Frontend Integration
- The frontend submits expenses with a default currency code.
- The backend enforces company currency standardization regardless of the submitted currency.

**Section sources**
- [SubmitExpense.jsx:58-60](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L58-L60)
- [expenseController.js:76-82](file://backend/controllers/expenseController.js#L76-L82)

## Dependency Analysis
The system exhibits clear separation of concerns:
- Controllers depend on models and services.
- Services depend on configuration constants and external APIs.
- Models define data contracts and defaults.
- Routes enforce validation and protect endpoints.

```mermaid
graph LR
Route["expenses.js"] --> Ctrl["expenseController.js"]
Ctrl --> ModelComp["Company.js"]
Ctrl --> ModelExp["Expense.js"]
Ctrl --> SvcCur["currencyService.js"]
SvcCur --> Consts["constants.js"]
```

**Diagram sources**
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-10](file://backend/controllers/expenseController.js#L1-L10)
- [Company.js:1-2](file://backend/models/Company.js#L1-L2)
- [Expense.js:1](file://backend/models/Expense.js#L1)
- [currencyService.js:1-2](file://backend/services/currencyService.js#L1-L2)
- [constants.js:1](file://backend/config/constants.js#L1)

**Section sources**
- [expenses.js:1-30](file://backend/routes/expenses.js#L1-L30)
- [expenseController.js:1-10](file://backend/controllers/expenseController.js#L1-L10)
- [currencyService.js:1-2](file://backend/services/currencyService.js#L1-L2)

## Performance Considerations
- Caching: Conversion rates cached for 1 hour; supported currencies cached for 24 hours to minimize API calls and latency.
- Rounding: Two-decimal rounding reduces precision overhead and aligns with typical financial expectations.
- Validation: Early validation prevents unnecessary downstream processing.
- Recommendation: Consider warming caches on startup and adding metrics for cache hit rates and API latency.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Currency conversion failures:
  - Symptom: Conversion throws an error or returns an unexpected result.
  - Causes: API key missing/unavailable, network issues, unsupported base/target currency pair.
  - Resolution: Verify EXCHANGE_RATE_API_KEY, retry after network stabilization, confirm currency codes are supported.
- Rate API downtime:
  - Symptom: Supported currencies fallback list is returned.
  - Resolution: Continue operations with fallback list; monitor API availability and retry later.
- Unsupported currency codes:
  - Symptom: Validation errors or conversion failures.
  - Resolution: Ensure currency codes are three-letter uppercase codes present in supported currencies.
- Company currency mismatch:
  - Symptom: Expenses not appearing in expected company currency.
  - Resolution: Confirm company currency setting and country mapping; ensure auto-detection is enabled if desired.

**Section sources**
- [currencyService.js:40-43](file://backend/services/currencyService.js#L40-L43)
- [currencyService.js:84-87](file://backend/services/currencyService.js#L84-L87)
- [expenses.js:11](file://backend/routes/expenses.js#L11)
- [Company.js:10-15](file://backend/models/Company.js#L10-L15)

## Conclusion
The multi-currency system provides robust real-time conversion, company-level currency standardization, and resilient caching. It validates inputs, enforces company currency defaults, and offers clear fallbacks during API outages. Extensions for new currencies and custom conversion logic are straightforward through configuration updates and service enhancements.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Adding New Currencies
Steps:
- Extend supported currencies list in constants.
- Ensure the third-party API supports the new currency pair.
- Test conversion and rounding behavior.
- Update any frontend defaults or validations if needed.

**Section sources**
- [constants.js:32-40](file://backend/config/constants.js#L32-L40)
- [currencyService.js:73-87](file://backend/services/currencyService.js#L73-L87)

### Customizing Conversion Logic
Options:
- Adjust cache TTLs for conversion rates and supported currencies.
- Modify rounding precision if required by jurisdictional rules.
- Introduce batch conversion for multiple expenses to optimize API usage.
- Add conversion rate thresholds or caps for risk controls.

**Section sources**
- [currencyService.js:32-34](file://backend/services/currencyService.js#L32-L34)
- [currencyService.js:78-80](file://backend/services/currencyService.js#L78-L80)
- [currencyService.js:52](file://backend/services/currencyService.js#L52)

### Example Scenarios
- Converting EUR to USD:
  - Request: getConversionRate(EUR, USD)
  - Response: cached or fetched rate; convertAmount(EUR amount, EUR, USD) returns converted amount and rate.
- Company currency standardization:
  - Submission: amount in JPY, company currency is USD.
  - Action: convertAmount(JPY amount, JPY, USD) then save Expense with amount in USD and conversionRate.

**Section sources**
- [currencyService.js:13-44](file://backend/services/currencyService.js#L13-L44)
- [expenseController.js:76-82](file://backend/controllers/expenseController.js#L76-L82)