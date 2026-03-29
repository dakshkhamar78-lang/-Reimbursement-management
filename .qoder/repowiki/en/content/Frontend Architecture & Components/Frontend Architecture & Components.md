# Frontend Architecture & Components

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [globals.css](file://frontend/src/styles/globals.css)
- [Button.jsx](file://frontend/src/components/common/Button/Button.jsx)
- [Button.css](file://frontend/src/components/common/Button/Button.css)
- [Card.jsx](file://frontend/src/components/common/Card/Card.jsx)
- [Card.css](file://frontend/src/components/common/Card/Card.css)
- [StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
- [StatsCard.css](file://frontend/src/components/dashboard/StatsCard/StatsCard.css)
- [index.js](file://frontend/src/store/index.js)
- [useAuthStore.js](file://frontend/src/store/useAuthStore.js)
- [useExpenseStore.js](file://frontend/src/store/useExpenseStore.js)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [useAuth.js](file://frontend/src/hooks/useAuth.js)
- [api.js](file://frontend/src/services/api.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Accessibility Compliance](#accessibility-compliance)
9. [Mobile Responsiveness](#mobile-responsiveness)
10. [Extending the Component Library](#extending-the-component-library)
11. [Troubleshooting Guide](#troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction
This document explains the React frontend architecture with a focus on component hierarchy, state management, and the glassmorphism design system. It covers reusable components (Button, Card), the StatsCard dashboard widget, routing with React Router, state management via Zustand stores, and responsive design principles. Practical usage examples, customization options, integration patterns, performance optimization tips, accessibility guidelines, and mobile responsiveness are included to help developers extend and maintain the system effectively.

## Project Structure
The frontend follows a feature-based organization with clear separation of concerns:
- Components: shared UI primitives under common and feature-specific folders
- Pages: route-level views grouped by domain (Auth, Dashboard, Expenses, Approvals, Analytics)
- Hooks: custom hooks wrapping Zustand stores for cohesive logic
- Services: API client with interceptors and connection testing
- Store: centralized Zustand stores exported via a single index
- Styles: Tailwind-based global styles and component-specific CSS

```mermaid
graph TB
subgraph "Entry"
MAIN["main.jsx"]
APP["App.jsx"]
end
subgraph "Routing"
ROUTER["React Router"]
PROTECTED["ProtectedRoute"]
end
subgraph "Pages"
ADMIN["AdminDashboard.jsx"]
end
subgraph "Components"
BTN["Button.jsx"]
CARD["Card.jsx"]
STATSCARD["StatsCard.jsx"]
end
subgraph "State"
STORE_IDX["store/index.js"]
AUTH_STORE["useAuthStore.js"]
EXPENSE_STORE["useExpenseStore.js"]
end
subgraph "Services"
API["api.js"]
end
subgraph "Styles"
GLOBALS["globals.css"]
BTN_CSS["Button.css"]
CARD_CSS["Card.css"]
STATS_CSS["StatsCard.css"]
end
MAIN --> APP
APP --> ROUTER
ROUTER --> PROTECTED
PROTECTED --> ADMIN
ADMIN --> STATSCARD
STATSCARD --> CARD
ADMIN --> BTN
STORE_IDX --> AUTH_STORE
STORE_IDX --> EXPENSE_STORE
ADMIN --> STORE_IDX
BTN --> BTN_CSS
CARD --> CARD_CSS
STATSCARD --> STATS_CSS
APP --> GLOBALS
ADMIN --> API
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [AdminDashboard.jsx:1-111](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L111)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)

## Core Components
- Button: A versatile button primitive supporting variants, sizes, icons, loading states, full-width layout, and disabled states. It encapsulates click handling and integrates with CSS animations for loading indicators.
- Card: A foundational container with optional glassmorphism effect, hover elevation, and clickable behavior. It supports variant borders and responsive padding.
- StatsCard: A dashboard metric card built atop Card, displaying title, value, optional icon, and percentage change with positive/negative coloring. Includes a loading skeleton.

These components form the foundation of the glassmorphism design system, leveraging shared CSS utilities and Tailwind classes for consistent visuals.

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

## Architecture Overview
The app initializes in main.jsx, renders App.jsx, and sets up React Router for protected/public routes. Authentication state is managed centrally via a Zustand store and exposed through a custom hook. Page components consume hooks and stores to orchestrate data fetching and UI rendering. The glassmorphism design system is unified through globals.css and component-specific styles.

```mermaid
sequenceDiagram
participant Root as "main.jsx"
participant App as "App.jsx"
participant Router as "React Router"
participant Protected as "ProtectedRoute"
participant Page as "AdminDashboard.jsx"
participant Hook as "useAuth.js"
participant Store as "useAuthStore.js"
participant API as "api.js"
Root->>App : Render App
App->>Router : Define routes
Router->>Protected : Wrap protected pages
Protected->>Store : Read isAuthenticated/user
Protected-->>Page : Render page if authorized
Page->>Hook : useAuth()
Hook->>Store : Subscribe to state/actions
Page->>API : Fetch dashboard/analytics data
API-->>Page : Return data
Page-->>Root : Render UI with StatsCard/Card/Button
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [AdminDashboard.jsx:1-111](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L111)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Detailed Component Analysis

### Glassmorphism Design System
The design system centers on a glass-like aesthetic with backdrop blur, subtle borders, and gradient overlays. Global CSS defines theme tokens and reusable glass classes. Component CSS extends these tokens for buttons, cards, and stat cards.

Key elements:
- Backdrop blur and gradient backgrounds unify the glass effect
- Hover transforms and layered shadows enhance depth
- Responsive adjustments for smaller screens
- Utility animations for interactive feedback

Practical usage:
- Apply glass classes to containers and inputs for consistent visuals
- Use gradient tokens for accent colors and animated text
- Maintain spacing and typography scales across components

**Section sources**
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

### Button Component
Behavior and props:
- Supports primary, secondary, success, danger, and outline variants
- Sizing options: small, medium, large
- Loading state with spinner animation
- Optional icon and full-width layout
- Disabled state and click handler guardrails

Integration patterns:
- Use secondary variant for secondary actions and glass-button styling
- Combine with icons for clear affordances
- Leverage loading state during async operations

Customization options:
- Extend variants by adding new CSS classes and mapping them in the component
- Adjust sizing tokens in CSS for new breakpoints
- Integrate with form controls and modals

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)

### Card Component
Features:
- Optional glass effect toggle
- Hover elevation and subtle scaling
- Clickable behavior support
- Variant border colors for semantic meaning

Usage:
- Wrap StatCards and content panels
- Use hover-enabled cards for interactive tiles
- Apply variant classes for contextual emphasis

Responsive behavior:
- Reduced padding and border radius on small screens

**Section sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)

### StatsCard Implementation
Structure:
- Header with title and colored icon
- Body with large value and optional change indicator
- Loading skeleton with spinner and label
- Color palette mapped to semantic meanings

Integration:
- Consumed by AdminDashboard to render KPIs
- Uses Card internally for consistent framing
- Accepts dynamic color and icon props

Customization:
- Add new color variants by extending the color mapping
- Support additional metric types by adjusting the body layout
- Localize labels and number formatting as needed

**Section sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [AdminDashboard.jsx:1-111](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L111)

### Routing with React Router
Routing strategy:
- Public routes for login/signup
- Protected routes with role-aware redirection
- Dynamic dashboard selection by user role
- Default redirect to dashboard

ProtectedRoute logic:
- Checks authentication and role constraints
- Redirects unauthenticated users to login
- Restricts access to admin/manager-only pages

**Section sources**
- [App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)
- [App.jsx:31-106](file://frontend/src/App.jsx#L31-L106)

### State Management with Zustand
Centralized stores:
- useAuthStore: manages user, token, authentication lifecycle, and profile updates
- useExpenseStore: manages expenses list, pagination, filters, and CRUD operations
- Additional stores exported via index.js for analytics, approvals, users, and company

Store patterns:
- Async actions with optimistic updates
- Error handling and loading states
- Filter reset and pagination coordination
- Utility helpers for query param formatting

Hook integration:
- useAuth wraps the auth store to expose computed helpers (isAdmin, isManager)
- Pages subscribe to store slices via hooks

**Section sources**
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)

### API Layer and Interceptors
Axios configuration:
- Base URL from environment variable with sensible fallback
- Request interceptor adds Authorization header and logs requests
- Response interceptor handles errors, redirects on 401, and shows user-friendly messages
- Connection testing utility for health checks

Integration:
- Services import the configured api instance
- Pages trigger API calls during lifecycle events
- Consistent error surfaces across the app

**Section sources**
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)

## Dependency Analysis
Component and module relationships:
- App.jsx depends on routing and protected route logic
- Pages depend on hooks and stores for data and actions
- Components depend on CSS modules for styling
- Stores depend on service modules for network calls
- Global styles define cross-cutting design tokens

```mermaid
graph LR
APP["App.jsx"] --> ROUTER["React Router"]
APP --> PROTECT["ProtectedRoute"]
PROTECT --> STORE_IDX["store/index.js"]
STORE_IDX --> AUTH["useAuthStore.js"]
STORE_IDX --> EXPENSE["useExpenseStore.js"]
PAGE["AdminDashboard.jsx"] --> HOOK["useAuth.js"]
PAGE --> STATSCARD["StatsCard.jsx"]
STATSCARD --> CARD["Card.jsx"]
PAGE --> API["api.js"]
GLOBALS["globals.css"] --> CARD
GLOBALS --> BTN["Button.jsx"]
GLOBALS --> STATS["StatsCard.jsx"]
```

**Diagram sources**
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [AdminDashboard.jsx:1-111](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L111)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

**Section sources**
- [App.jsx:1-109](file://frontend/src/App.jsx#L1-L109)
- [index.js:1-8](file://frontend/src/store/index.js#L1-L8)
- [useAuthStore.js:1-96](file://frontend/src/store/useAuthStore.js#L1-L96)
- [useExpenseStore.js:1-200](file://frontend/src/store/useExpenseStore.js#L1-L200)
- [AdminDashboard.jsx:1-111](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L111)
- [useAuth.js:1-68](file://frontend/src/hooks/useAuth.js#L1-L68)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [api.js:1-116](file://frontend/src/services/api.js#L1-L116)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

## Performance Considerations
- Lazy-load page components to reduce initial bundle size
- Use CSS transitions and transforms for smooth animations; avoid layout thrashing
- Prefer memoization for derived data in hooks and components
- Optimize images and assets; leverage modern formats
- Minimize re-renders by selecting minimal state slices in components
- Use virtualized lists for large datasets when applicable
- Keep CSS modular and scoped to avoid unnecessary cascade recalculations

## Accessibility Compliance
- Ensure sufficient color contrast against glass backgrounds
- Provide ARIA attributes where interactive elements lack native semantics
- Use semantic HTML and proper heading hierarchy
- Support keyboard navigation and focus management
- Offer text alternatives for icons and decorative elements
- Test with screen readers and assistive technologies
- Maintain readable font sizes and line heights

## Mobile Responsiveness
- Utilize responsive breakpoints in component CSS and Tailwind utilities
- Adjust padding, font sizes, and spacing for small screens
- Ensure touch targets meet minimum size requirements
- Test gesture interactions and viewport behavior
- Preserve readability and usability on portrait and landscape orientations

## Extending the Component Library
Guidance for adding new components:
- Follow the existing folder structure under components/common
- Create a dedicated JSX and CSS pair
- Define a clear prop contract with sensible defaults
- Reuse global design tokens and glass classes
- Add variants thoughtfully and document usage
- Write simple stories or examples for quick iteration
- Keep component composition predictable (e.g., StatsCard inside Card)

Maintaining design consistency:
- Centralize theme tokens in globals.css
- Use Tailwind utilities sparingly; prefer custom CSS for complex effects
- Establish naming conventions for variants and modifiers
- Document component APIs and usage patterns
- Review PRs for adherence to the design system

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures: Verify token presence and expiration; check interceptor behavior on 401 responses
- Network connectivity: Use the connection test utility to confirm backend availability
- Styling inconsistencies: Confirm CSS import order and Tailwind directives are present
- Route protection: Ensure ProtectedRoute receives correct role constraints and redirects appropriately
- Store state not updating: Verify async actions resolve and state updates occur after awaited calls

**Section sources**
- [api.js:53-96](file://frontend/src/services/api.js#L53-L96)
- [App.jsx:16-29](file://frontend/src/App.jsx#L16-L29)
- [useAuthStore.js:56-65](file://frontend/src/store/useAuthStore.js#L56-L65)
- [useExpenseStore.js:107-126](file://frontend/src/store/useExpenseStore.js#L107-L126)

## Conclusion
The frontend architecture leverages a clear component hierarchy, a robust glassmorphism design system, and centralized state management with Zustand. React Router enforces secure and role-aware navigation, while global styles and component CSS ensure visual consistency. By following the extension and maintenance guidelines, teams can reliably grow the component library and uphold design and performance standards across the application.