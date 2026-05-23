---
name: SecureTrust Escrow
colors:
  surface: '#faf8ff'
  surface-dim: '#d9d9e4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3fd'
  surface-container: '#ededf8'
  surface-container-high: '#e7e7f2'
  surface-container-highest: '#e1e2ec'
  on-surface: '#191b23'
  on-surface-variant: '#434654'
  inverse-surface: '#2e3038'
  inverse-on-surface: '#f0f0fb'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#0c56d0'
  primary: '#003d9b'
  on-primary: '#ffffff'
  primary-container: '#0052cc'
  on-primary-container: '#c4d2ff'
  inverse-primary: '#b2c5ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#7b2600'
  on-tertiary: '#ffffff'
  tertiary-container: '#a33500'
  on-tertiary-container: '#ffc6b2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001848'
  on-primary-fixed-variant: '#0040a2'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59b'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#812800'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ec'
  danger-red: '#EF4444'
  warning-orange: '#F59E0B'
  neutral-gray: '#64748B'
  background-subtle: '#F8FAFC'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  button-text:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  container-margin-mobile: 16px
  container-margin-desktop: 24px
  gutter: 16px
  stack-gap-sm: 8px
  stack-gap-md: 16px
  stack-gap-lg: 24px
---

## Brand & Style

The brand personality for this design system is **Professional, Transparent, and Authoritative**. As a financial intermediary, the UI must prioritize a sense of security and absolute clarity over decorative flair. The target audience includes both individual consumers (buyers) and merchants (sellers) who require high levels of trust during high-stakes dispute or transaction phases.

The design style is **Corporate / Modern** with a focus on functional clarity. It utilizes a structured, grid-based approach with subtle tonal layering to establish hierarchy. The aesthetic avoids unnecessary distractions, using generous whitespace to reduce cognitive load during complex forms (like refund applications) and high-contrast signaling for action-oriented workflows.

## Colors

The color palette is functionally mapped to transaction states to provide immediate visual feedback. 

- **Primary Blue (#0052CC):** Used for primary system navigation, core CTAs, and "System Standard" states. It represents the "Escrow" holding state—stable and professional.
- **Success Green (#10B981):** Reserved for "Order Finished," "Payment Released," and "Refund Approved." It signifies positive completion.
- **Danger Red (#EF4444):** Used for "File Dispute," "Refund Rejected," and critical errors. It demands immediate attention.
- **Warning Orange (#F59E0B):** Used for pending actions, countdown timers (Safety Net), and "Action Required" status for merchants.
- **Neutral Gray (#64748B):** Used for secondary text, disabled states, and outlines to maintain a clean, institutional feel.

The default mode is **Light**, utilizing a near-white background to ensure maximum legibility and a sense of "clean" financial record-keeping.

## Typography

This design system uses **Inter** for all primary interface elements. Its high x-height and neutral grotesque style provide the legibility required for dense transaction data and status updates. 

For technical or "system-generated" identifiers—such as Transaction IDs, Tracking Numbers, or API status codes—**JetBrains Mono** is used in a "label-caps" style. This monospaced choice reinforces the "Escrow System" identity, making automated data points feel distinct from user-generated content.

On mobile devices, headlines scale down to prevent excessive wrapping in order to keep "Order Summary" cards compact. All body text maintains a minimum of 14px to ensure accessibility during on-the-go dispute filing.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a 12-column structure for desktop and a single-column vertical stack for mobile. 

- **Mobile-First Approach:** All transactional forms (Refunds/Disputes) are designed to be full-width on mobile to maximize tap targets for photo uploads and dropdowns.
- **Rhythm:** A 4px baseline grid ensures consistent vertical rhythm. Components are separated by `stack-gap-md` (16px) by default.
- **Transaction Cards:** On desktop, the "Order Overview" and "Resolution Timeline" occupy a 2/3 and 1/3 split respectively. On mobile, these reflow into a sequential vertical timeline.
- **Safe Margins:** A 16px lateral margin is enforced on all mobile views to prevent content from touching screen edges.

## Elevation & Depth

To maintain a sense of credibility and "flat" institutional design, this design system avoids heavy shadows. Instead, it uses **Tonal Layers** and **Low-contrast outlines**.

- **Level 0 (Background):** `#F8FAFC` (Subtle Gray).
- **Level 1 (Cards/Surface):** White (`#FFFFFF`) with a 1px solid border (`#E2E8F0`). No shadow.
- **Level 2 (Active Modals/Pop-ups):** White with a soft, diffused 15% opacity gray shadow (Blur: 10px, Y-Offset: 4px). This is used for confirmation prompts like "Confirm Order Completion."
- **Focus States:** High-contrast 2px blue rings around input fields and buttons to ensure clear "User Control" as per UX requirements.

## Shapes

The design system uses **Soft (0.25rem)** roundedness. 

This specific radius provides a balance between the "sharpness" of traditional banking/legal software and the "friendliness" of modern e-commerce. 
- **Buttons and Inputs:** Use a 4px radius (`rounded-md`).
- **Status Badges:** Use a fully rounded pill shape (1rem+) to differentiate them from actionable buttons.
- **Merchant Dashboard Widgets:** Use `rounded-lg` (8px) to create distinct visual containers for high-level data.

## Components

### Buttons
- **Primary Action (Confirm Order):** Solid Success Green with white text. High prominence.
- **Secondary Action (Request Refund):** Outlined Danger Red or Warning Orange. Clear "Warning" signal without being the dominant page action.
- **Admin/Neutral Action:** Solid Primary Blue for "Final Decisions."

### Status Badges
Badges use a "Tinted" style: a light background version of the state color with dark text of the same hue (e.g., Warning Orange text on a light peach background). This ensures the status is readable but doesn't compete with buttons.

### Actionable Lists (Order History)
Each list item is a Level 1 Card. It must include a "Safety Net" indicator—a small countdown timer label in the top right corner if the auto-complete window is active.

### Input Fields & Uploaders
- **Dropdowns:** Standardized heights (48px) for mobile-friendly tapping.
- **Evidence Uploader:** A dashed-border container with a centered icon. Upon upload, displays a thumbnail with a "Remove" (X) overlay in Danger Red.

### Cards
All transaction details are grouped in white cards with 1px borders. Titles within cards use `headline-md` for clear sectioning.