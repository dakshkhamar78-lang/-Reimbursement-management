# Design System & Styling

<cite>
**Referenced Files in This Document**
- [tailwind.config.js](file://frontend/tailwind.config.js)
- [postcss.config.js](file://frontend/postcss.config.js)
- [globals.css](file://frontend/src/styles/globals.css)
- [package.json](file://frontend/package.json)
- [vite.config.js](file://frontend/vite.config.js)
- [Button.jsx](file://frontend/src/components/common/Button/Button.jsx)
- [Button.css](file://frontend/src/components/common/Button/Button.css)
- [Card.jsx](file://frontend/src/components/common/Card/Card.jsx)
- [Card.css](file://frontend/src/components/common/Card/Card.css)
- [StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
- [StatsCard.css](file://frontend/src/components/dashboard/StatsCard/StatsCard.css)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [SubmitExpense.jsx](file://frontend/src/pages/Expenses/SubmitExpense.jsx)
- [PendingApprovals.jsx](file://frontend/src/pages/Approvals/PendingApprovals.jsx)
- [Overview.jsx](file://frontend/src/pages/Analytics/Overview.jsx)
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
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
This document describes the comprehensive design system used in the frontend, focusing on glassmorphism effects, blur backgrounds, gradient overlays, and modern UI patterns. It explains the TailwindCSS configuration, custom utility classes, and design tokens present in the codebase. It also documents the color palette, typography hierarchy, spacing system, component styling patterns, CSS-in-JS integration via React components, theme customization, responsive design, accessibility considerations, dark mode readiness, and cross-browser compatibility. Finally, it provides guidelines for maintaining design consistency and extending the design system.

## Project Structure
The styling pipeline is built around Vite, PostCSS, and TailwindCSS. Global styles and design tokens are defined in a single global stylesheet, while individual components encapsulate reusable UI elements with consistent styling. Tailwind is configured to extend colors, animations, and backdrop blur values, and PostCSS applies Tailwind and Autoprefixer during builds.

```mermaid
graph TB
Vite["Vite Build<br/>vite.config.js"] --> PostCSS["PostCSS Pipeline<br/>postcss.config.js"]
PostCSS --> Tailwind["TailwindCSS Config<br/>tailwind.config.js"]
Tailwind --> Globals["Global Styles<br/>globals.css"]
Globals --> Components["Components<br/>Button, Card, StatsCard"]
Components --> Pages["Pages<br/>AdminDashboard, SubmitExpense, Analytics"]
Pages --> App["App Shell<br/>App.jsx"]
App --> Main["Entry Point<br/>main.jsx"]
```

**Diagram sources**
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [SubmitExpense.jsx:1-225](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L225)
- [Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)

**Section sources**
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)

## Core Components
The design system centers on three reusable components that embody glassmorphism and gradient aesthetics:

- Button: Provides primary, secondary, success, danger, and outline variants with consistent sizing, hover states, and loading indicators.
- Card: Offers a base card with glassmorphism styling and optional hover elevation.
- StatsCard: A specialized card variant for displaying metrics with icons and directional change indicators.

These components are composed across pages to maintain visual consistency and reduce duplication.

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

## Architecture Overview
The styling architecture integrates Tailwind utilities with custom CSS for advanced effects like glassmorphism and gradients. The build pipeline ensures vendor prefixes and Tailwind’s JIT compilation. Pages consume components that apply design tokens and utility classes, while the global stylesheet centralizes theme variables and animations.

```mermaid
graph TB
subgraph "Build Pipeline"
Vite["Vite"] --> PostCSS["PostCSS"]
PostCSS --> Tailwind["TailwindCSS"]
end
subgraph "Styling Layer"
Tailwind --> Utilities["Utility Classes<br/>colors, blur, animation"]
Utilities --> Components["Components<br/>Button, Card, StatsCard"]
Components --> Pages["Pages<br/>AdminDashboard, Analytics, SubmitExpense"]
Globals["globals.css"] --> Components
Globals --> Pages
end
subgraph "Theme Tokens"
Colors["Design Tokens<br/>colors, gradients, shadows"]
Animations["Animations<br/>float, pulse-glow"]
Blur["Backdrop Blur<br/>xs, custom values"]
end
Globals --> Colors
Globals --> Animations
Tailwind --> Blur
```

**Diagram sources**
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [SubmitExpense.jsx:1-225](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L225)

## Detailed Component Analysis

### TailwindCSS Configuration and Theme Tokens
- Content scanning targets HTML and all JSX/TSX under src.
- Extended color palette includes primary, secondary, and accent palettes with default, dark, and light variants.
- Backdrop blur extension adds a custom extra-small blur value.
- Animation and keyframes define floating and pulsing effects for interactive elements.

These extensions enable consistent, scalable styling across components and pages.

**Section sources**
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

### Global Styles and Design Tokens
- Root-level CSS variables define primary and secondary gradients, glass background, border, and shadow tokens.
- Base typography and body styles use system fonts with smoothing and a dark gradient background.
- Glassmorphism utilities (.glass-panel, .glass-card, .glass-button, .glass-input) provide consistent blur, borders, and transitions.
- Gradient text utility applies background clipping for gradient text effects.
- Animations include float and pulse-glow, plus reusable keyframes.
- Scrollbar styling is customized for webkit-based browsers.
- Utility classes for 3D transforms and backface visibility support advanced UI interactions.

**Section sources**
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

### Button Component
- Accepts variant, size, loading, disabled, icon, and full-width props.
- Applies Tailwind utilities for layout and transitions, with custom hover and focus states.
- Includes a spinner animation for loading states.
- Integrates with form inputs and page layouts seamlessly.

```mermaid
classDiagram
class Button {
+variant : string
+size : string
+loading : boolean
+disabled : boolean
+onClick() : void
+type : string
+className : string
+icon : ReactNode
+fullWidth : boolean
}
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)

### Card Component
- Supports glass and hover behaviors with consistent border radii, backdrop blur, and box-shadows.
- Provides variant-specific border colors for semantic emphasis.
- Includes responsive adjustments for smaller screens.

```mermaid
classDiagram
class Card {
+children : ReactNode
+className : string
+onClick() : void
+hover : boolean
+glass : boolean
}
```

**Diagram sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

**Section sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)

### StatsCard Component
- Displays metric title, value, icon, and percentage change with positive/negative coloring.
- Uses a spinner for loading states and integrates with the Card component.

```mermaid
classDiagram
class StatsCard {
+title : string
+value : string
+change : number
+icon : string
+color : string
+loading : boolean
}
```

**Diagram sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)

**Section sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

### Page-Level Usage Patterns
- AdminDashboard composes StatsCard and Card components, applying gradient text and glass buttons for quick actions.
- SubmitExpense integrates Card, Button, and form inputs styled with glass-like inputs and consistent spacing.
- Analytics and PendingApprovals showcase glass cards and panels for data presentation.

```mermaid
sequenceDiagram
participant Page as "Page Component"
participant Card as "Card Component"
participant Button as "Button Component"
participant Stats as "StatsCard Component"
Page->>Card : Render with glass and hover props
Page->>Button : Render primary/secondary variants
Page->>Stats : Render metrics with icons and change
Card-->>Page : Apply glass styles and transitions
Button-->>Page : Emit click events and loading states
Stats-->>Page : Display values and directional change
```

**Diagram sources**
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [SubmitExpense.jsx:1-225](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L225)
- [Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [PendingApprovals.jsx:1-20](file://frontend/src/pages/Approvals/PendingApprovals.jsx#L1-L20)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)

**Section sources**
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [SubmitExpense.jsx:1-225](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L225)
- [Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [PendingApprovals.jsx:1-20](file://frontend/src/pages/Approvals/PendingApprovals.jsx#L1-L20)

## Dependency Analysis
The styling stack depends on Vite for bundling, PostCSS for processing, TailwindCSS for utilities, and browser support for backdrop filters and gradients. The global stylesheet defines tokens consumed by components and pages.

```mermaid
graph LR
Vite["vite.config.js"] --> PostCSS["postcss.config.js"]
PostCSS --> Tailwind["tailwind.config.js"]
Tailwind --> Globals["globals.css"]
Globals --> Components["Button.css, Card.css, StatsCard.css"]
Components --> Pages["AdminDashboard.jsx, SubmitExpense.jsx, Overview.jsx"]
App["App.jsx"] --> Pages
Main["main.jsx"] --> App
```

**Diagram sources**
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)
- [SubmitExpense.jsx:1-225](file://frontend/src/pages/Expenses/SubmitExpense.jsx#L1-L225)
- [Overview.jsx:1-43](file://frontend/src/pages/Analytics/Overview.jsx#L1-L43)
- [App.jsx:1-130](file://frontend/src/App.jsx#L1-L130)
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)

**Section sources**
- [package.json:1-38](file://frontend/package.json#L1-L38)
- [vite.config.js:1-26](file://frontend/vite.config.js#L1-L26)
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)

## Performance Considerations
- Glassmorphism relies on backdrop-filter and blur; ensure hardware acceleration is leveraged by animating transform and opacity rather than layout-affecting properties.
- Prefer Tailwind utilities for common patterns to minimize CSS bundle size.
- Keep animation durations and easing functions consistent to avoid jank.
- Use lazy loading for heavy visuals (e.g., charts) to improve initial render performance.

## Troubleshooting Guide
- Glass effects not visible: Verify browser support for backdrop-filter and ensure the page background is dark enough to show contrast.
- Animations not playing: Confirm keyframes are defined and animation utilities are applied correctly.
- Scrollbar styling not working: Ensure webkit-based browser rendering and that the global stylesheet is included.
- Tailwind utilities missing: Verify content paths in the Tailwind config include all JSX/TSX files and rebuild the project.

**Section sources**
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

## Conclusion
The design system combines TailwindCSS utilities with custom CSS to deliver a cohesive, modern UI centered on glassmorphism, gradients, and smooth animations. The configuration and global tokens provide a scalable foundation for consistent theming, while component-level patterns ensure reusability across pages. By adhering to the guidelines below, teams can maintain design consistency and extend the system effectively.

## Appendices

### Color Palette
- Primary: default, dark, light
- Secondary: default, dark, light
- Accent: default, dark, light

**Section sources**
- [tailwind.config.js:9-25](file://frontend/tailwind.config.js#L9-L25)

### Typography Hierarchy
- Body and headings use system fonts with smoothing for readability.
- Gradient text utility enables gradient-styled headings.

**Section sources**
- [globals.css:19-29](file://frontend/src/styles/globals.css#L19-L29)
- [globals.css:107-112](file://frontend/src/styles/globals.css#L107-L112)

### Spacing System
- Consistent padding and margins across components; responsive adjustments for smaller screens.

**Section sources**
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)

### Component Styling Patterns
- Glassmorphism: backdrop-filter blur, semi-transparent backgrounds, subtle borders, and soft shadows.
- Gradient overlays: linear gradients for buttons and text.
- Animations: float and pulse-glow for interactive emphasis.

**Section sources**
- [globals.css:35-131](file://frontend/src/styles/globals.css#L35-L131)
- [Button.css:37-90](file://frontend/src/components/common/Button/Button.css#L37-L90)
- [Card.css:1-37](file://frontend/src/components/common/Card/Card.css#L1-L37)

### CSS-in-JS Integration
- React components encapsulate styling via imported CSS modules, enabling dynamic props and controlled composition.

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)

### Theme Customization
- Extend Tailwind colors and animation/keyframes in the Tailwind config.
- Add new CSS variables in the global stylesheet for consistent token usage.

**Section sources**
- [tailwind.config.js:7-38](file://frontend/tailwind.config.js#L7-L38)
- [globals.css:5-11](file://frontend/src/styles/globals.css#L5-L11)

### Responsive Design Breakpoints
- Tailwind’s default breakpoints are used implicitly in pages (e.g., md, lg grid columns).
- Component CSS includes media queries for responsive adjustments.

**Section sources**
- [AdminDashboard.jsx:80-84](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L80-L84)
- [Card.css:56-62](file://frontend/src/components/common/Card/Card.css#L56-L62)

### Accessibility Compliance
- Ensure sufficient color contrast against glass backgrounds.
- Provide focus-visible outlines for interactive elements.
- Use semantic HTML and ARIA attributes where appropriate.

**Section sources**
- [globals.css:96-100](file://frontend/src/styles/globals.css#L96-L100)

### Dark Mode Implementation
- The current theme is dark; introduce a toggle to switch between dark and light modes by adjusting global variables and component backgrounds.

[No sources needed since this section provides general guidance]

### Cross-Browser Compatibility
- Backdrop filter requires vendor prefixes; ensure Autoprefixer runs via PostCSS.
- Test gradients and animations across browsers and degrade gracefully where unsupported.

**Section sources**
- [postcss.config.js:1-7](file://frontend/postcss.config.js#L1-L7)
- [globals.css:38-39](file://frontend/src/styles/globals.css#L38-L39)

### Maintaining Design Consistency and Extending the System
- Centralize design tokens in the global stylesheet and Tailwind config.
- Encapsulate component styles in dedicated CSS modules and reuse consistently.
- Document component APIs and prop contracts to prevent divergence.
- Add new utilities and animations incrementally and keep naming consistent.

[No sources needed since this section provides general guidance]