# Component Library

<cite>
**Referenced Files in This Document**
- [Button.jsx](file://frontend/src/components/common/Button/Button.jsx)
- [Button.css](file://frontend/src/components/common/Button/Button.css)
- [Card.jsx](file://frontend/src/components/common/Card/Card.jsx)
- [Card.css](file://frontend/src/components/common/Card/Card.css)
- [StatsCard.jsx](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx)
- [StatsCard.css](file://frontend/src/components/dashboard/StatsCard/StatsCard.css)
- [globals.css](file://frontend/src/styles/globals.css)
- [tailwind.config.js](file://frontend/tailwind.config.js)
- [AdminDashboard.jsx](file://frontend/src/pages/Dashboard/AdminDashboard.jsx)
- [App.jsx](file://frontend/src/App.jsx)
- [package.json](file://frontend/package.json)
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
This document describes the reusable UI component library used in the frontend application. It focuses on three key components:
- Button: A versatile button component with variants, sizes, loading states, icons, and full-width support.
- Card: A flexible container supporting glassmorphism, hover effects, and clickable interactions.
- StatsCard: A specialized card for displaying KPI metrics with optional loading states, icons, and directional change indicators.

The documentation covers component props, CSS classes, customization options, composition patterns, accessibility considerations, responsive behavior, and guidelines for extending the library while maintaining design consistency.

## Project Structure
The component library is organized by feature and shared patterns:
- Common components live under a shared directory and are imported by page-specific components.
- Global design tokens and animations are centralized in global styles and Tailwind configuration.
- Example usage demonstrates composition patterns and responsive layouts.

```mermaid
graph TB
subgraph "Common Components"
BTN["Button<br/>Button.jsx + Button.css"]
CRD["Card<br/>Card.jsx + Card.css"]
end
subgraph "Dashboard Components"
STS["StatsCard<br/>StatsCard.jsx + StatsCard.css"]
end
subgraph "Pages"
ADM["AdminDashboard.jsx"]
end
subgraph "Styles"
GLOB["globals.css"]
TW["tailwind.config.js"]
end
STS --> CRD
ADM --> STS
ADM --> CRD
BTN --> GLOB
CRD --> GLOB
STS --> GLOB
GLOB --> TW
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)

## Core Components
This section documents the props, styling, and behavior of each component.

### Button
Props
- children: Node — Button label or content.
- variant: Enum ['primary','secondary','success','danger','outline'] — Visual appearance and color scheme.
- size: Enum ['sm','md','lg'] — Padding and typography sizing.
- loading: Boolean — Shows spinner and disables interaction.
- disabled: Boolean — Disables interaction and reduces opacity.
- onClick: Function — Handler invoked on click when not loading/disabled.
- type: String — HTML button type attribute.
- className: String — Additional CSS classes appended to defaults.
- icon: Node — Optional leading icon node.
- fullWidth: Boolean — Expands to 100% width.

Interaction states
- Hover: Variants with interactive states apply transforms and shadows.
- Focus/Active: Inherits browser focus ring via default button styling.
- Disabled/Loading: Prevents onClick and sets pointer events appropriately.

Styling and CSS classes
- Base class: btn
- Size classes: btn-sm, btn-md, btn-lg
- Variant classes: btn-primary, btn-secondary, btn-success, btn-danger, btn-outline
- Modifier classes: btn-full (full width), btn-spinner (inline spinner), btn-icon, btn-text
- Animation: spin keyframe for spinner

Accessibility
- Uses native button semantics and disabled attribute.
- Inherits focus-visible styles from global theme.

Responsive behavior
- No explicit media queries; relies on global spacing and typography scaling.

Customization
- Add extra classes via className.
- Override styles by targeting btn-* classes or using utility classes from globals.css.

Usage example
- See StatsCard quick action buttons using glass-button utility classes.

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [globals.css:60-82](file://frontend/src/styles/globals.css#L60-L82)

### Card
Props
- children: Node — Content inside the card.
- className: String — Additional CSS classes appended to defaults.
- onClick: Function — Optional click handler; adds pointer cursor.
- hover: Boolean — Enables hover lift and shadow expansion.
- glass: Boolean — Applies glassmorphism backdrop and border styles.

Styling and CSS classes
- Base class: card
- Modifier classes: glass (glassmorphism effect), card-hover (interactive hover), onclick-enabled (pointer cursor)
- Variant border classes: card-primary, card-success, card-warning, card-danger
- Responsive adjustments: reduced padding and border radius on small screens

Composition patterns
- Used as a container for StatsCard and other page sections.
- Combined with utility classes from globals.css for consistent spacing and gradients.

Accessibility
- No special ARIA attributes; relies on semantic div and optional onClick for affordance.

Responsive behavior
- Media query adjusts padding and border radius for mobile.

Customization
- Add extra classes via className.
- Toggle hover and glass via props.
- Extend variants by adding new border color classes.

**Section sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [globals.css:35-58](file://frontend/src/styles/globals.css#L35-L58)

### StatsCard
Props
- title: String — Metric header text.
- value: String — Primary metric value.
- change: Number — Optional percentage delta; positive/negative affects styling.
- icon: Node — Optional leading icon node.
- color: Enum ['primary','success','danger','warning'] — Controls icon color.
- loading: Boolean — Renders a centered loader and message.

Rendering logic
- Loading state: Displays spinner and “Loading...” message inside a Card.
- Normal state: Displays title, icon, value, and change indicator with directional arrow.

Styling and CSS classes
- Container: stats-card (minimum height)
- Header: stats-header (flex between title and icon)
- Title: stats-title (uppercase, subtle color)
- Icon: stats-icon (colored via inline style)
- Body: stats-body (column layout)
- Value: stats-value (large, bold)
- Change: stats-change (positive/negative variants)

Composition patterns
- Wraps Card to inherit glass and hover behavior.
- Integrates with page layouts (e.g., AdminDashboard grid).

Accessibility
- No special ARIA roles; relies on semantic structure and visible indicators.

Responsive behavior
- Uses relative units and flex layout; minimal adjustments for readability.

Customization
- Pass color to set icon tint.
- Provide icon node for richer visuals.
- Use loading prop during async data fetching.

**Section sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

## Architecture Overview
The component library follows a layered approach:
- Shared components (Button, Card) provide foundational UI primitives.
- Domain-specific components (StatsCard) compose shared components to deliver feature-specific UI.
- Global styles define design tokens, gradients, and glassmorphism utilities.
- Tailwind configuration extends color palettes and animations for consistent theming.

```mermaid
graph TB
BTN["Button.jsx"]
CRD["Card.jsx"]
STS["StatsCard.jsx"]
GLOB["globals.css"]
TW["tailwind.config.js"]
STS --> CRD
BTN --> GLOB
CRD --> GLOB
STS --> GLOB
GLOB --> TW
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

## Detailed Component Analysis

### Button Component Analysis
Button implements a compact, extensible design with clear variants and states.

```mermaid
classDiagram
class Button {
+React.FC
+props.children
+props.variant
+props.size
+props.loading
+props.disabled
+props.onClick
+props.type
+props.className
+props.icon
+props.fullWidth
+handleClick(e)
}
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)

Behavioral flow (click handling):

```mermaid
flowchart TD
Start(["Click event"]) --> CheckLoading["Is loading or disabled?"]
CheckLoading --> |Yes| Stop["Ignore click"]
CheckLoading --> |No| CallHandler["Invoke onClick callback"]
CallHandler --> End(["Exit"])
Stop --> End
```

**Diagram sources**
- [Button.jsx:15-18](file://frontend/src/components/common/Button/Button.jsx#L15-L18)

Styling and variants:

```mermaid
flowchart TD
Base["Base: .btn"] --> Sizes["Sizes: .btn-sm | .btn-md | .btn-lg"]
Base --> Variants["Variants: .btn-primary | .btn-secondary | .btn-success | .btn-danger | .btn-outline"]
Variants --> HoverStates["Hover states per variant"]
Base --> Modifiers["Modifiers: .btn-full, .btn-spinner, .btn-icon"]
```

**Diagram sources**
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)

### Card Component Analysis
Card provides a flexible container with glassmorphism and hover enhancements.

```mermaid
classDiagram
class Card {
+React.FC
+props.children
+props.className
+props.onClick
+props.hover
+props.glass
}
```

**Diagram sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

Glassmorphism and hover effects:

```mermaid
flowchart TD
Container["Container: .card"] --> Glass["Glass: .glass"]
Container --> Hover[".card-hover:hover"]
Hover --> Transform["Translate up + scale"]
Hover --> Shadow["Enhanced shadow + inner highlight"]
Glass --> Background["Gradient + blur + border"]
```

**Diagram sources**
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [globals.css:35-58](file://frontend/src/styles/globals.css#L35-L58)

Responsive behavior:

```mermaid
flowchart TD
Breakpoint["Max width 768px"] --> ReducePadding["Reduce padding"]
Breakpoint --> ReduceRadius["Reduce border radius"]
```

**Diagram sources**
- [Card.css:56-62](file://frontend/src/components/common/Card/Card.css#L56-L62)

**Section sources**
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [globals.css:35-58](file://frontend/src/styles/globals.css#L35-L58)

### StatsCard Component Analysis
StatsCard composes Card to present KPI metrics with optional loading and change indicators.

```mermaid
classDiagram
class StatsCard {
+React.FC
+props.title
+props.value
+props.change
+props.icon
+props.color
+props.loading
+getColorClass()
}
StatsCard --> Card : "wraps"
```

**Diagram sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

Loading and normal rendering:

```mermaid
sequenceDiagram
participant Caller as "Parent Component"
participant Stats as "StatsCard"
participant Card as "Card"
Caller->>Stats : render(props)
alt loading = true
Stats->>Card : render loading layout
Card-->>Caller : glass panel with spinner
else loading = false
Stats->>Card : render metric layout
Card-->>Caller : title/value/change with optional icon
end
```

**Diagram sources**
- [StatsCard.jsx:21-30](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L21-L30)
- [StatsCard.jsx:32-52](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L32-L52)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

Change indicator styling:

```mermaid
flowchart TD
Change["stats-change"] --> Positive["positive variant"]
Change --> Negative["negative variant"]
Positive --> Green["Color: success"]
Negative --> Red["Color: danger"]
```

**Diagram sources**
- [StatsCard.css:39-53](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L39-L53)

**Section sources**
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

### Example Composition Pattern: AdminDashboard
AdminDashboard demonstrates:
- Grid layout for StatsCard items.
- Quick action buttons styled with glass-button utility classes.
- Card containers for grouped content.

```mermaid
sequenceDiagram
participant Page as "AdminDashboard"
participant Stats as "StatsCard"
participant Card as "Card"
Page->>Stats : render stat item
Stats->>Card : wrap with glass + hover
Page->>Page : render grid of StatsCard
Page->>Card : render quick actions section
```

**Diagram sources**
- [AdminDashboard.jsx:79-84](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L79-L84)
- [AdminDashboard.jsx:87-126](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L87-L126)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)

**Section sources**
- [AdminDashboard.jsx:1-133](file://frontend/src/pages/Dashboard/AdminDashboard.jsx#L1-L133)

## Dependency Analysis
Component dependencies and external integrations:
- Button depends on local CSS for styling and inherits focus/active states from global styles.
- Card depends on globals.css for glassmorphism utilities and Tailwind configuration for color tokens.
- StatsCard depends on Card and uses color mapping for icon tinting.
- Global styles and Tailwind configuration provide consistent theming across components.

```mermaid
graph LR
BTN["Button.jsx"] --> BTN_CSS["Button.css"]
CRD["Card.jsx"] --> CRD_CSS["Card.css"]
STS["StatsCard.jsx"] --> CRD
STS --> STS_CSS["StatsCard.css"]
BTN_CSS --> GLOB["globals.css"]
CRD_CSS --> GLOB
STS_CSS --> GLOB
GLOB --> TW["tailwind.config.js"]
```

**Diagram sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Button.css:1-117](file://frontend/src/components/common/Button/Button.css#L1-L117)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [Card.css:1-63](file://frontend/src/components/common/Card/Card.css#L1-L63)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [StatsCard.css:1-77](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L1-L77)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

**Section sources**
- [Button.jsx:1-35](file://frontend/src/components/common/Button/Button.jsx#L1-L35)
- [Card.jsx:1-21](file://frontend/src/components/common/Card/Card.jsx#L1-L21)
- [StatsCard.jsx:1-56](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L1-L56)
- [globals.css:1-169](file://frontend/src/styles/globals.css#L1-L169)
- [tailwind.config.js:1-43](file://frontend/tailwind.config.js#L1-L43)

## Performance Considerations
- Prefer utility classes from globals.css and Tailwind to minimize custom CSS and reduce repaint costs.
- Use Card’s hover and glass effects judiciously; they rely on transforms and backdrop filters that can be expensive on low-end devices.
- Keep Button and StatsCard lightweight by avoiding deep nesting and excessive re-renders.
- Use lazy loading and Suspense boundaries around heavy pages to improve perceived performance.

## Troubleshooting Guide
Common issues and resolutions:
- Button not responding to clicks
  - Ensure loading and disabled props are not set to true.
  - Verify onClick is passed and not null.
  - Confirm the button is not visually disabled by parent styles.
  - Reference: [Button.jsx:15-18](file://frontend/src/components/common/Button/Button.jsx#L15-L18), [Button.css:15-18](file://frontend/src/components/common/Button/Button.css#L15-L18)

- Card lacks glass effect
  - Ensure glass prop is true and Card is rendered with glass class.
  - Verify globals.css is included and Tailwind is generating backdrop utilities.
  - Reference: [Card.jsx](file://frontend/src/components/common/Card/Card.jsx#L12), [Card.css:13-23](file://frontend/src/components/common/Card/Card.css#L13-L23), [globals.css:35-58](file://frontend/src/styles/globals.css#L35-L58)

- StatsCard change indicator not colored
  - Provide a numeric change prop; positive/negative classes are applied automatically.
  - Reference: [StatsCard.jsx:45-49](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L45-L49), [StatsCard.css:47-53](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L47-L53)

- Responsive layout breaks on small screens
  - Card reduces padding and border radius below 768px.
  - Reference: [Card.css:57-62](file://frontend/src/components/common/Card/Card.css#L57-L62)

**Section sources**
- [Button.jsx:15-18](file://frontend/src/components/common/Button/Button.jsx#L15-L18)
- [Button.css:15-18](file://frontend/src/components/common/Button/Button.css#L15-L18)
- [Card.jsx](file://frontend/src/components/common/Card/Card.jsx#L12)
- [Card.css:13-23](file://frontend/src/components/common/Card/Card.css#L13-L23)
- [globals.css:35-58](file://frontend/src/styles/globals.css#L35-L58)
- [StatsCard.jsx:45-49](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L45-L49)
- [StatsCard.css:47-53](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L47-L53)
- [Card.css:57-62](file://frontend/src/components/common/Card/Card.css#L57-L62)

## Conclusion
The component library provides a cohesive set of primitives for building modern, accessible UIs with consistent glassmorphism and responsive behavior. Button offers flexible variants and states, Card delivers robust container styling, and StatsCard encapsulates KPI presentation patterns. By leveraging globals.css and Tailwind configuration, teams can maintain design consistency while composing components effectively across pages.

## Appendices

### Props Reference Summary
- Button
  - variant: primary | secondary | success | danger | outline
  - size: sm | md | lg
  - loading: Boolean
  - disabled: Boolean
  - icon: Node
  - fullWidth: Boolean
  - type: String
  - className: String
- Card
  - hover: Boolean
  - glass: Boolean
  - onClick: Function
- StatsCard
  - title: String
  - value: String
  - change: Number
  - icon: Node
  - color: primary | success | danger | warning
  - loading: Boolean

**Section sources**
- [Button.jsx:3-14](file://frontend/src/components/common/Button/Button.jsx#L3-L14)
- [Card.jsx:3-9](file://frontend/src/components/common/Card/Card.jsx#L3-L9)
- [StatsCard.jsx:4-11](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L4-L11)

### Accessibility Checklist
- Buttons
  - Use appropriate variant for context (e.g., destructive actions with danger).
  - Provide meaningful children or aria-label when icon-only.
  - Ensure sufficient color contrast against backgrounds.
- Cards
  - Use hover and focus-visible indicators where applicable.
  - Avoid relying solely on color to convey meaning.
- StatsCard
  - Pair change indicators with descriptive titles.
  - Ensure icons are decorative or accompanied by text alternatives.

### Extensibility Guidelines
- Adding a new Button variant
  - Define a new CSS class in Button.css.
  - Update variant selection logic if needed.
  - Reference: [Button.css:36-90](file://frontend/src/components/common/Button/Button.css#L36-L90)
- Adding a new Card variant
  - Introduce a new border color class in Card.css.
  - Reference: [Card.css:39-54](file://frontend/src/components/common/Card/Card.css#L39-L54)
- Creating a new StatsCard variant
  - Extend color mapping and add new CSS classes for icon tinting.
  - Reference: [StatsCard.jsx:12-19](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L12-L19), [StatsCard.css:47-53](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L47-L53)
- Maintaining design consistency
  - Centralize design tokens in globals.css and Tailwind config.
  - Reference: [globals.css:5-11](file://frontend/src/styles/globals.css#L5-L11), [tailwind.config.js:7-38](file://frontend/tailwind.config.js#L7-L38)

**Section sources**
- [Button.css:36-90](file://frontend/src/components/common/Button/Button.css#L36-L90)
- [Card.css:39-54](file://frontend/src/components/common/Card/Card.css#L39-L54)
- [StatsCard.jsx:12-19](file://frontend/src/components/dashboard/StatsCard/StatsCard.jsx#L12-L19)
- [StatsCard.css:47-53](file://frontend/src/components/dashboard/StatsCard/StatsCard.css#L47-L53)
- [globals.css:5-11](file://frontend/src/styles/globals.css#L5-L11)
- [tailwind.config.js:7-38](file://frontend/tailwind.config.js#L7-L38)