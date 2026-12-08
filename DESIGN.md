---
project: PilaGo
description: A digital tricycle queue management system designed to make the traditional "pila" system in the Philippines organized, transparent, and fair. Built with Django (Backend) and React + Tailwind CSS (Frontend), optimized for outdoor high-glare environments, mobile devices, and large-format terminal TV displays.
tokens:
  colors:
    primary:
      solid: "#0F2042" # Deep Navy (Brand anchor, headers, dark theme base)
      hover: "#081226"
      light: "rgba(15, 32, 66, 0.08)"
      contrast: "#FFFFFF"
    secondary:
      solid: "#1E88E5" # Kinetic Blue (Primary CTAs, active queue states, highlights)
      hover: "#1565C0"
      light: "rgba(30, 136, 229, 0.12)"
      contrast: "#FFFFFF"
    neutral:
      darkest: "#121826" # Charred Charcoal
      dark: "#374151" # Steel Gray
      muted: "#6B7280" # Muted Slate
      light: "#F3F4F6" # Warm Gray
      lightest: "#FFFFFF" # Pure White
    surface:
      bg_light: "#F9FAFB" # Outdoor daytime high-contrast canvas
      bg_dark: "#0F2042" # Night/evening & TV On-Board high-visibility canvas
      card_light: "#FFFFFF"
      card_dark: "#162A52"
      border_light: "#E5E7EB"
      border_dark: "#26427A"
    status:
      success: "#10B981" # Emerald (Go / Biyahe Na)
      success_bg: "#ECFDF5"
      warning: "#F59E0B" # Amber (Kasado / Standby / Next)
      warning_bg: "#FFFBEB"
      error: "#EF4444" # Red (Nilampasan / Skip / No Show)
      error_bg: "#FEF2F2"
      info: "#3B82F6" # Blue (Sa Pila / Active)
      info_bg: "#EFF6FF"
  typography:
    family:
      sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
      mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    weights:
      regular: "400"
      medium: "500"
      semibold: "600"
      bold: "700"
      black: "900"
    sizes:
      tiny: "0.75rem" # 12px (Minimum floor for outdoor readability)
      base: "0.9375rem" # 15px (Default body size for bumpy rides)
      lead: "1.125rem" # 18px (Card titles & section headers)
      large: "1.5rem" # 24px (Page headers)
      huge: "2.25rem" # 36px (Rank #01 / Hero headings)
      tv_display: "4.5rem" # 72px (Public TV On-Board queue numbers)
    leading:
      tight: "1.15"
      normal: "1.5"
      relaxed: "1.6"
  shapes:
    radius:
      small: "4px"
      button: "8px"
      card: "12px"
      pill: "9999px"
  spacing:
    none: "0px"
    xs: "4px"
    sm: "8px"
    md: "12px"
    lg: "16px"
    xl: "24px"
    xxl: "36px"
  elevation:
    none: "none"
    flat: "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
    active: "0 4px 6px -1px rgba(15, 32, 66, 0.12), 0 2px 4px -1px rgba(15, 32, 66, 0.06)"
    ticket: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)"
  components:
    button:
      min_height: "48px"
      padding: "{spacing.md} {spacing.lg}"
      radius: "{shapes.radius.button}"
      font_size: "{typography.sizes.base}"
      font_weight: "{typography.weights.bold}"
    card:
      padding: "{spacing.lg}"
      radius: "{shapes.radius.card}"
      border: "1px solid {surface.border_light}"
      shadow: "{elevation.flat}"
    input:
      min_height: "48px"
      padding: "{spacing.md}"
      radius: "{shapes.radius.button}"
      border: "1px solid {surface.border_light}"
    status_badge:
      padding: "{spacing.xs} {spacing.md}"
      radius: "{shapes.radius.pill}"
      font_size: "{typography.sizes.tiny}"
      font_weight: "{typography.weights.bold}"
---

# PilaGo Design System

## Overview
PilaGo is a mobile-first, outdoor-ready digital queue management platform engineered to bring fairness, transparency, and speed to Philippine tricycle terminals (*pila*). Designed for real-world terminal conditions—glaring sunlight, night-shift operations, bumpy rides, and entry-level Android devices—this system prioritizes ultra-high contrast, zero-latency native typography, and oversized (`48px` minimum) touch targets. Every label, status, and prompt uses natural, respectful terminal **Taglish** so passengers, drivers, and dispatchers can operate the platform instinctively without training.

---

## Colors

### Brand & Surface Strategy
- **Primary (`{colors.primary.solid}` — `#0F2042` Deep Navy)**: The institutional anchor of PilaGo. Used for top navigation bars, primary headers, brand wordmarks, and dark-mode/TV On-Board backgrounds.
- **Secondary (`{colors.secondary.solid}` — `#1E88E5` Kinetic Blue)**: Represents forward motion and active dispatching. Used for primary action buttons (`Kumuha ng Tiket`, `I-Kasado`), active navigation indicators, and current-rank borders.
- **Dual-Environment Surfaces**:
  - **Daytime Outdoor Mode (`{surface.bg_light}` — `#F9FAFB`)**: High-brightness neutral background with pure `#FFFFFF` cards and `#E5E7EB` borders to prevent screen washout in direct sunlight.
  - **Night & TV On-Board Mode (`{surface.bg_dark}` — `#0F2042`)**: Deep Navy canvas with `#162A52` elevated cards and crisp white typography for evening terminal operations and public TV monitors.

### Semantic Status Tokens
Status colors are never used alone; they must always be paired with uppercase Taglish status labels:
- **Success (`{status.success}` — `#10B981` / `{status.success_bg}`)**: Active dispatch, paid fare, boarding go-signal (`BIYAHE NA (GO)`).
- **Warning (`{status.warning}` — `#F59E0B` / `{status.warning_bg}`)**: Next in line, standby alert (`KASADO NA`, `SUSUNOD`).
- **Info (`{status.info}` — `#3B82F6` / `{status.info_bg}`)**: Registered and waiting normally in queue (`SA PILA`).
- **Error (`{status.error}` — `#EF4444` / `{status.error_bg}`)**: Missed call, skipped turn, or route alert (`NILAMPASAN / SKIP`, `KANSELADO`).

---

## Typography

### Native System Font Stack
To guarantee instant rendering on low-bandwidth mobile data connections in terminal zones, PilaGo strictly uses the native OS sans-serif stack (`{typography.family.sans}`). Monospace (`{typography.family.mono}`) is reserved strictly for Ticket IDs (`PG-2026-1029`), TODA plate numbers (`TODA-456`), and peso fare figures (`₱25.00`).

### Semantic Type Scale
| Role | Token | Weight | Usage & Taglish Example |
| :--- | :--- | :--- | :--- |
| **TV / Hero Queue Rank** | `{typography.sizes.tv_display}` | `black (900)` | Public TV boarding numbers (`#29`, `#115`) |
| **Priority Rank Digit** | `{typography.sizes.huge}` | `black (900)` | Top card queue position (`#01`, `#02`) |
| **Page Title** | `{typography.sizes.large}` | `bold (700)` | Screen headers (`Kasalukuyang Pila`, `Dispatcher Hub`) |
| **Card / Section Header** | `{typography.sizes.lead}` | `semibold (600)` | Driver names, route headers (`Mang Tomas`) |
| **Body & Button Label** | `{typography.sizes.base}` | `bold (700)` / `regular (400)` | Buttons (`I-BIYAHE NA`), fare breakdowns |
| **Badge & Metadata** | `{typography.sizes.tiny}` | `bold (700)` | Status pills (`KASADO NA`), plate tags, timestamps |

---

## Layout

### Responsive Breakpoints & View Modes
1. **Mobile App Shell (`360px` – `480px` primary target)**: Single-column layout (`max-w-lg mx-auto`) with a sticky top brand header and a fixed 4-tab bottom navigation bar (`Bayan`, `Pila`, `Tiket`, `Admin`).
2. **Dispatcher & Admin Web View (`768px` – `1280px`)**: Multi-column grid pairing live queue boards on the left with rapid dispatcher action controls and fare matrix tables on the right.
3. **TV On-Board Public Display (`1280px+` 16:9 Landscape)**: Full-bleed dark navy (`#0F2042`) split-screen display featuring oversized queue numbers (`72px`), live departure tickers, and zero interactive form controls.

### Spacing & Touch Ergonomics
- Built on a strict **8px spatial grid** (`{spacing.sm}` = `8px`, `{spacing.lg}` = `16px`, `{spacing.xl}` = `24px`).
- **Minimum Touch Target**: Every interactive button, radio card, and row action must have a minimum height of **`48px`** with at least **`8px`** (`{spacing.sm}`) spacing between adjacent triggers to prevent mis-taps outdoors.

---

## Elevation & Depth

PilaGo avoids heavy drop shadows and glassmorphism, which wash out under outdoor glare and tax entry-level mobile GPUs:
- **Flat Structural Borders (`{elevation.flat}`)**: Cards rely on crisp `1px solid {surface.border_light}` outlines (`2px solid {colors.secondary.solid}` for active `#01` rank cards) rather than soft shadows.
- **Active Tap Feedback (`{elevation.active}`)**: Pressing a card or button applies an immediate `100ms` background shift and subtle border reinforcement.
- **Perforated Ticket Elevation (`{elevation.ticket}`)**: The Digital Trip Ticket uses a distinct `2px` border paired with a horizontal dashed tear-line (`border-dashed`) to mimic a physical transit receipt.

---

## Shapes

- **Cards & Containers (`{shapes.radius.card}` — `12px`)**: Used for Queue Board cards, Digital Trip Tickets, and Fare Estimator panels.
- **Buttons & Inputs (`{shapes.radius.button}` — `8px`)**: Provides a sturdy, utilitarian feel for dispatcher triggers (`I-Biyahe Na`, `Skip`) and form fields.
- **Plate & ID Tags (`{shapes.radius.small}` — `4px`)**: Crisp rectangular badges for tricycle body numbers (`TODA-456`).
- **Status Indicators (`{shapes.radius.pill}` — `9999px`)**: Full capsule pills for real-time queue statuses (`LIVE`, `KASADO NA`, `STANDBY`).

---

## Components

### 1. Queue Board Card (`Card na Pila`)
Displays a driver's rank, TODA plate number, route, and status.
- **Default (`Sa Pila`)**: White background (`#FFFFFF`), `1px` border (`#E5E7EB`), muted rank number (`#03`), neutral badge.
- **Active / Next (`#01 Kasado Na`)**: Highlighted with `2px solid {status.warning}` or `{colors.secondary.solid}`, tinted header strip, bold `36px` rank number, and full-width dual dispatcher action buttons.
- **Disabled / Departed**: Reduced opacity (`0.6`), gray badge (`UMALIS NA`), non-interactive.

### 2. Digital Trip Ticket (`Digital Tiket`)
High-contrast passenger pass preventing fare overcharging.
- **Structure**: Header (`PilaGo DIGITAL TICKET`), monospace Ticket ID (`PG-2026-1029`), high-contrast centered QR code (`128x128px`), and itemized Taglish fare table (`Rutang Biyahe`, `Pamasahe`, `Oras ng Pila`, `Uri ng Pasahero` with Regular vs. 20% Student/Senior/PWD discount).
- **States**:
  - `Valid / Active`: Crisp white card, dark navy QR code, emerald `VALID PASS` badge.
  - `Used / Scanned`: Muted gray overlay with red `NAAYOS NA / USED` stamp.

### 3. Primary & Dispatcher Action Buttons
- **Primary CTA (`Kumuha ng Tiket`, `I-Kasado`)**:
  - `Default`: `{colors.secondary.solid}` (`#1E88E5`) fill, `#FFFFFF` bold text, `48px` height.
  - `Hover / Active`: `{colors.secondary.hover}` (`#1565C0`).
  - `Disabled`: `#E5E7EB` fill, `#6B7280` text, `cursor-not-allowed`.
- **Go / Dispatch Trigger (`I-BIYAHE NA (GO)`)**:
  - `Default`: `{status.success}` (`#10B981`) fill, `#FFFFFF` bold uppercase text.
  - `Focus`: `2px` outer ring in `#0F2042`.
- **Skip / Penalty Trigger (`NILAMPASAN / SKIP`)**:
  - `Default`: `{status.error_bg}` (`#FEF2F2`) fill, `1px solid {status.error}`, `#EF4444` bold text.

### 4. Form Inputs & Selectors (Login, Sign-Up, Ticketing)
- **Default**: `#F9FAFB` background, `1px solid #E5E7EB`, `48px` height, `15px` text.
- **Focus**: `#FFFFFF` background, `2px solid {colors.secondary.solid}`, zero outline clipping.
- **Error**: `{status.error_bg}` fill, `2px solid {status.error}`, paired with explicit Taglish helper text below (e.g., *"Mali ang 6-digit PIN o Plaka."*).

---

## Do's and Don'ts

### Do's
- **Use Authentic Terminal Taglish**: Write UI copy the way Filipino commuters and drivers speak (*"Mga Nakapila"*, *"Pamasahe"*, *"Kasado Na"*, *"Nilampasan"*).
- **Enforce `48px` Minimum Touch Targets**: Ensure every action button and form control can be tapped accurately while standing in line or holding a phone one-handed.
- **Pair Color with Text & Icons**: Always combine semantic colors with explicit labels and icons so colorblind users and sun-glared screens remain 100% legible.
- **Keep Ticket Data Scannable**: Display the QR code, destination, and exact peso fare (`₱`) above the fold without requiring scrolling.

### Don'ts
- **Never Use Text Smaller Than `12px`**: Anything below `{typography.sizes.tiny}` becomes unreadable outdoors.
- **Never Rely on External Web Fonts or Heavy CDNs for Critical Layout**: Always ensure core CSS/Tailwind styles are bundled locally or compiled into the build so pages never render as unstyled HTML.
- **Never Hide Critical Actions Behind Hover Menus**: Mobile devices and public TV displays have no hover states; keep `I-Biyahe Na` and `Skip` directly visible on active dispatcher cards.
- **Never Use Low-Contrast Pastel Text on White**: Maintain a minimum `4.5:1` WCAG AA contrast ratio across all daytime cards and `7:1` AAA contrast on TV On-Board screens.
