---
name: GEC Pulse Executive Suite
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#404751'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#707882'
  outline-variant: '#bfc7d2'
  surface-tint: '#00639c'
  primary: '#00629c'
  on-primary: '#ffffff'
  primary-container: '#007cc3'
  on-primary-container: '#00050e'
  inverse-primary: '#98cbff'
  secondary: '#a83900'
  on-secondary: '#ffffff'
  secondary-container: '#fd5900'
  on-secondary-container: '#501600'
  tertiary: '#4f5f75'
  on-tertiary: '#ffffff'
  tertiary-container: '#68788f'
  on-tertiary-container: '#000510'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cfe5ff'
  primary-fixed-dim: '#98cbff'
  on-primary-fixed: '#001d33'
  on-primary-fixed-variant: '#004a77'
  secondary-fixed: '#ffdbcf'
  secondary-fixed-dim: '#ffb59a'
  on-secondary-fixed: '#380d00'
  on-secondary-fixed-variant: '#802900'
  tertiary-fixed: '#d3e4fe'
  tertiary-fixed-dim: '#b7c8e1'
  on-tertiary-fixed: '#0b1c30'
  on-tertiary-fixed-variant: '#38485d'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  unit-xs: 4px
  unit-sm: 8px
  unit-md: 16px
  unit-lg: 24px
  unit-xl: 32px
---

## Brand & Style

The design system is engineered for high-performance corporate environments, specifically tailored for the "Frontrunner" demographic. The brand personality is **authoritative yet accessible**, projecting a sense of precision, reliability, and modern technological leadership. 

The aesthetic follows a **Corporate-Modern** movement with a focus on high-information density presented through a clean, systematic lens. It avoids visual clutter, favoring structural clarity and subtle depth over aggressive decorative elements. The goal is to evoke an emotional response of "confidence and focus," ensuring that metrics and data-driven insights remain the focal point of the user experience.

## Colors

The color strategy is anchored by the **Primary Blue (#007CC3)**, used exclusively for primary actions and brand identifiers to maintain professional continuity. The **Accent Orange (#FF5A00)** serves as a high-visibility signal for achievements, growth metrics, and critical highlights, providing a warm contrast to the cooler primary palette.

The interface utilizes a "Slate" neutral scale to manage hierarchy. Backgrounds use a very light slate tint to reduce eye strain, while borders use a slightly darker tone to define structural boundaries without creating heavy visual separation. Text colors are tiered from a deep slate-900 for headings to a slate-600 for supporting metadata.

## Typography

This design system utilizes **Inter** for its neutral, systematic utility. The typographic scale is designed for clarity in data-dense dashboards. 

- **Headlines:** Use tighter letter-spacing and semi-bold weights to command attention without excessive scale.
- **Body Text:** Standardized at 14px and 16px for optimal legibility in analytical reports.
- **Labels:** Small caps or medium weights are used for category labels and table headers to distinguish them from interactive content.
- **Hierarchy:** Use color (Slate-900 vs Slate-600) rather than just size to denote importance.

## Layout & Spacing

The layout is built on a **12-column fluid grid** for desktop, transitioning to a **4-column grid** for mobile. It follows an 8px spacing rhythm to ensure mathematical consistency across all components.

- **Desktop:** 12 columns, 24px gutters, 32px side margins.
- **Tablet:** 8 columns, 20px gutters, 24px side margins.
- **Mobile:** 4 columns, 16px gutters, 16px side margins.

Use white space aggressively to separate logical sections rather than relying solely on lines. Vertical rhythm should prioritize grouping related data points with `unit-sm` and separating distinct sections with `unit-xl`.

## Elevation & Depth

Visual hierarchy is established through **Tonal Layering** and **Ambient Shadows**. The design avoids heavy black shadows in favor of soft, slate-tinted blurs that mimic a natural light source.

- **Level 0 (Base):** Background (#F8FAFC) - The canvas.
- **Level 1 (Card):** Surface (#FFFFFF) with a 1px border (#E2E8F0). No shadow or `shadow-sm` for subtle definition.
- **Level 2 (Hover/Navigation):** `shadow-md` (0 4px 6px -1px rgb(0 0 0 / 0.1)). Used for interactive cards and dropdowns.
- **Level 3 (Modals/Overlays):** `shadow-lg` (0 10px 15px -3px rgb(0 0 0 / 0.1)) to pull critical information to the absolute foreground.

Borders are the primary method of containment; shadows are used sparingly to indicate interactivity or temporary elevation.

## Shapes

The design system uses **rounded-xl (0.5rem/8px base)** as the standard for all container elements. This creates a modern, approachable feel that softens the "stiff" corporate nature of the data.

- **Standard Components:** 8px (Buttons, Inputs, Small Cards).
- **Large Containers:** 16px (Main Dashboard Cards, Modals).
- **Utility Items:** 4px (Tooltips, small badges).
- **Circular:** Used strictly for Avatars and Icon backgrounds to provide a distinct shape contrast against the predominantly rectangular grid.

## Components

### Buttons
- **Primary:** Solid #007CC3 with white text. 8px border radius. On hover, darken to #0066A0.
- **Secondary:** Transparent background with #007CC3 border and text. 
- **Ghost:** No border/background, #475569 text. High-contrast #007CC3 on hover.

### Cards
- **Stat Cards:** White background, Slate-200 border. Use Accent Orange for the metric value and a small sparkline for trend visualization.
- **Interactive Cards:** Shift from 1px border to `shadow-md` on hover.

### Input Fields
- **Default:** White background, 1px Slate-200 border, 8px radius. 
- **Focus State:** 1px #007CC3 border with a 3px soft blue glow (ring).

### Chips & Badges
- **Achievement Chips:** Pale Orange background (#FFF7ED) with #FF5A00 text.
- **Status Badges:** Use "dot" indicators alongside text for accessibility (e.g., Success = Green Dot + Label).

### Lists
- Use horizontal dividers (#E2E8F0) only. Vertical borders in lists should be avoided to maintain a clean flow. Use 16px padding between list items.

### Navigation
- **Side Rail:** Fixed width, subtle Slate-50 background. Active state indicated by a 4px vertical Primary Blue line on the left edge and semi-bold text.