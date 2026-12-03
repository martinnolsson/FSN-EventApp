---
name: Formula Student Nordics
description: Borderless dark monochrome mobile companion UI (Ambient Obsidian, Jet Black, Onyx, Graphite, Platinum, Ash) with four strict status colors and a floating frosted-glass navbar.
colors:
  bg-ambient: "#121314"
  bg-shell: "#1A1A1A"
  surface-recessed: "#121314"
  surface-card: "#222526"
  surface-card-hover: "#2C3033"
  surface-elevated: "#353A3E"
  accent-platinum: "#E0E0E0"
  accent-ash: "#BFBFBF"
  status-passed: "#34D399"
  status-progress: "#38A5F5"
  status-queued: "#FBBF24"
  status-not-started: "#F87171"
  text-primary: "#E0E0E0"
  text-secondary: "#BFBFBF"
  text-muted: "#A6A8AA"
  text-on-platinum: "#1A1A1A"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "2.45rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.24rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.96rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
rounded:
  input: "12px"
  button: "14px"
  composer: "20px"
  card: "22px"
  shell: "36px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "13px"
  lg: "20px"
components:
  button-primary:
    backgroundColor: "{colors.accent-platinum}"
    textColor: "{colors.text-on-platinum}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  button-secondary:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.button}"
    padding: "12px 14px"
  card-matte:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.card}"
    padding: "15px 16px"
  input-field:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.input}"
    padding: "10px 12px"
  status-badge:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

# Design System: Formula Student Nordics

## Overview

**Creative North Star: "Matte Onyx Bento"**

Built for teams, volunteers, and visitors operating one-handed in the paddock at Ljungbyhed Raceway, Formula Student Nordics anchors dense competition essentials on a borderless, matte-dark mobile shell. Depth and hierarchy come from disciplined tonal steps—moving from Ambient Obsidian (`#121314`) and a Jet Black shell (`#1A1A1A`) up through Onyx cards (`#222526`) and Graphite wells (`#353A3E`)—rather than hairline strokes or heavy drop shadows.

Against that quiet monochrome canvas, Platinum (`#E0E0E0`) and Ash (`#BFBFBF`) carry primary actions and typography, while color is rationed to two purposeful channels: four strict status hues for trackside telemetry and safety, and a soft iridescent cyan-indigo-pink blurred orb that signals the live AI assistant.

**Key Characteristics:**
- Solid Jet Black canvas (`#1A1A1A`) with recessed Obsidian (`#121314`) control wells and zero element borders across cards, inputs, and navigation.
- Monochrome Platinum (`#E0E0E0`) and Ash (`#BFBFBF`) primary actions and typography, paired with an iridescent cyan/indigo/pink blurred AI orb for the `Ask AI` card, chat backdrop, and floating AI Chat button.
- Strictly four status colors (`#34D399` green, `#38A5F5` blue, `#FBBF24` yellow, `#F87171` red) for scrutineering badges, the 4-segment Home status strip, Map pins, Event categories, Emergency 112, and AI escalation states.
- Floating frosted-glass pill bottom navigation (`Home`, `Map`, `Scrutineering`, `Events`) paired with a detached circular AI Chat orb button and a gradual bottom fade mask on scrollable views.

## Colors

A restrained monochrome surface ladder paired with four high-signal status hues.

### Primary
- **Platinum** (`#E0E0E0`): Primary CTA fills (paired with Jet Black `#1A1A1A` text), active focus rings, and primary copy.
- **Ash** (`#BFBFBF`): Secondary text, inactive navigation icons, and the lower stop of the primary button gradient (`linear-gradient(135deg, #E0E0E0 0%, #BFBFBF 100%)`).

### Neutral
- **Ambient Obsidian** (`#121314`): Desktop stage backdrop, browser `theme-color`, and recessed selector/filter wells (`--surface-recessed`).
- **Jet Black Shell** (`#1A1A1A`): Primary app canvas ground (`--bg-shell`) and dark text on Platinum fills (`--text-on-platinum`).
- **Onyx Card** (`#222526`): Default matte card surface (`--surface-card`) and translucent base (`rgba(34, 37, 38, 0.88)`) for the floating navbar.
- **Slate Hover** (`#2C3033`): Interactive card hover step (`--surface-card-hover`).
- **Graphite Well** (`#353A3E`): Elevated active nav pills, secondary buttons, icon wells, and form inputs (`--surface-elevated`).
- **Muted Pewter** (`#A6A8AA`): Placeholder text, metadata timestamps, and secondary captions.

### Status
- **Track Emerald** (`#34D399`): `Passed` scrutineering stations, Live FAQ badge, Facilities, and Info indicators.
- **Telemetry Blue** (`#38A5F5`): `In Progress` scrutineering stations, Dynamic events, and Track zones.
- **Paddock Amber** (`#FBBF24`): `Queued` scrutineering stations, Static events, Pits & Tech zones, and Info Center escalation confirmation.
- **Safety Red** (`#F87171`): `Not Started` scrutineering stations, Emergency 112 action, and error states.

### Named Rules
**The Status-Only Color Rule.** Reserve green, blue, yellow, and red strictly for scrutineering status, map zones, event categories, emergency actions, and AI escalation states—never for generic decorative chrome.
**The Iridescent AI Signature Rule.** Restrict the cyan (`rgba(125, 211, 252)`), indigo (`rgba(129, 140, 248)`), and pink (`rgba(244, 114, 182)`) radial blur exclusively to AI assistant touchpoints (`Ask AI` bento tile, chat ambient glow, and the detached AI Chat FAB).

## Typography

**Display Font:** `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif`
**Body Font:** `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif`

**Character:** Native system sans-serif tuned for crisp outdoor legibility at a raceway, using tight display tracking and tabular figures for live counts and schedules.

### Hierarchy
- **Display** (`800`, `clamp(2.15rem, 9.2vw, 2.45rem)`, `line-height: 1`, `letter-spacing: -0.015em`): Uppercase `FS NORDICS` header wordmark.
- **Headline** (`700`, `1.24rem`, `line-height: 1.2`, `letter-spacing: -0.025em`): Section titles and primary card headings.
- **Title** (`600`, `0.96rem`, `line-height: 1.25`): Bento mini-card titles, station names, and event rows.
- **Body** (`400`, `0.9375rem` / `15px`, `line-height: 1.45`): Chat messages, zone descriptions, and general copy (`16px` on `<input>` fields to prevent iOS auto-zoom).
- **Label** (`600`, `0.75rem`, `line-height: 1.2`): Meta pills, team selector codes, status badges, and bottom nav labels.

### Named Rules
**The Tabular Telemetry Rule.** Apply `font-variant-numeric: tabular-nums` to all scrutineering counts, event timestamps, and team car numbers (`E27`, `2 / 4 Passed`) so live updates never shift layout width.

## Layout

A single-column mobile-first shell centered inside a `430px` rounded frame (`height: min(844px, calc(100dvh - 40px))`) on desktop viewports, expanding full-bleed edge-to-edge on phones (`<= 480px`).

- **Home Bento Grid:** Two-column grid (`gap: 13px`) pairing compact utility tiles (`Emergency 112 / Event Manager`, `Pit Layout`, `Ask AI`, `Upcoming`) with full-width venue and scrutineering summary cards.
- **Mobile Safe Areas & Standalone PWA:** On `<= 480px`, `.app-stage` fills `100%` of the viewport (`@media (display-mode: standalone)` extends `html` by `env(safe-area-inset-top, 0px)` so `black-translucent` status bars leave zero bottom dead-zone). Headers offset by `env(safe-area-inset-top, 0px)`, and `.bottom-nav` sits at `--nav-bottom: max(12px, calc(env(safe-area-inset-bottom, 0px) - 10px))`.
- **Scroll Fade Mask:** Scrollable views (`Home`, `Scrutineering`, `Events`) apply a bottom `mask-image` gradient above `--nav-bottom` so content dissolves smoothly behind the floating navbar.

## Elevation & Depth

Surfaces are **flat and borderless by default**, separating through stepped dark-gray luminance (`#121314` → `#1A1A1A` → `#222526` → `#2C3033` → `#353A3E`) rather than borders or heavy shadows. Frosted translucency (`backdrop-filter: blur(18px–22px) saturate(140%)`) is used on floating overlays—the bottom navbar, chat topbar, and chat composer—so ambient AI color bleeds softly through.

### Shadow Vocabulary
- **Shell Frame** (`box-shadow: 0 28px 70px rgba(0, 0, 0, 0.65)`): Grounds the `430px` mobile shell on desktop viewports.
- **Floating Overlay** (`box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45)`): Lifts floating map controls and popovers above the Leaflet canvas.
- **Composer Focus Ring** (`box-shadow: 0 0 0 2px #E0E0E0`): Highlights the active chat composer without adding a resting border.

### Named Rules
**The No-Line Rule.** Never add `1px` borders around cards, buttons, inputs, chips, or the floating navbar; rely on tonal surface contrast and frosted blur instead.

## Shapes

Generous, tactile rounding scales with container size:
- **Pills & Badges** (`999px`): Navigation pill group, detached AI FAB (`50%`), team selector, meta pills, and status badges.
- **Cards** (`22px`): All matte bento, scrutineering, event, and map detail cards.
- **Chat Composer** (`20px`): Rounded frosted-glass message bar.
- **Buttons** (`14px`) & **Inputs** (`12px`): Crisp, thumb-friendly interactive controls.
- **App Shell** (`36px` on desktop, `0px` on `<= 480px` mobile).

## Components

### Buttons
- **Shape:** Smoothly rounded rectangle (`14px` radius).
- **Primary:** Platinum gradient fill (`linear-gradient(135deg, #E0E0E0 0%, #BFBFBF 100%)`) with Jet Black text (`#1A1A1A`), `600` weight, `12px 16px` padding.
- **Hover / Focus:** Lifts `translateY(-1px)` with `filter: brightness(1.06)`; keyboard focus uses a `2px solid #E0E0E0` outline with `2px` offset.
- **Secondary:** Graphite Well (`#353A3E`) fill with Platinum text (`#E0E0E0`), `12px 14px` padding.

### Cards / Containers
- **Corner Style:** `22px` radius.
- **Background:** Matte Onyx (`#222526`), shifting to `#2C3033` and `translateY(-2px)` on interactive hover.
- **Shadow Strategy:** Flat at rest (no border, no drop shadow).
- **Internal Padding:** `15px 16px` on bento tiles; `12px 14px` on compact bars.

### Inputs / Fields
- **Style:** Borderless Graphite Well (`#353A3E`) with `12px` radius and `10px 12px` padding (`16px` font size to prevent iOS Safari zoom); chat composer uses frosted Onyx (`rgba(34, 37, 38, 0.72)`, `20px` radius, `backdrop-filter: blur(18px)`).
- **Focus:** Composer shifts to `rgba(44, 48, 51, 0.84)` with a `2px` Platinum ring (`box-shadow: 0 0 0 2px #E0E0E0`).
- **Disabled:** `opacity: 0.45`, `cursor: not-allowed`.

### Navigation
- **Floating Liquid-Glass Navbar:** Centered `60px` tall row anchored at `bottom: var(--nav-bottom)` (`16px` horizontal inset), split into a 4-column frosted pill (`rgba(34, 37, 38, 0.88)`, `backdrop-filter: blur(22px) saturate(140%)`) and a detached `60px` circular AI Chat button (`gap: 10px`). Active tab pill fills with `rgba(53, 58, 62, 0.92)`.

### Signature Component: Iridescent AI Orb
- Inside `.nav-ai-fab`, `.ai-orb` layers three blurred radial gradients (sky `#38BDF8`, pink `#F472B6`, indigo `#818CF8`, `filter: blur(9px) saturate(125%)`) with a slow `7s` drift animation (`ai-orb-drift`), intensifying to `opacity: 0.95` when the Chat tab is active.

## Do's and Don'ts

### Do:
- **Do** separate surfaces using tonal steps (`#121314` → `#1A1A1A` → `#222526` → `#353A3E`) instead of borders.
- **Do** apply `tabular-nums` to all times, car codes, and scrutineering counts.
- **Do** keep `<input>` font-size at `16px` on mobile and respect `env(safe-area-inset-top/bottom)` in standalone PWA mode.

### Don't:
- **Don't** add borders around cards, inputs, or chips, or drop shadows to the floating navbar.
- **Don't** use red, yellow, green, or blue for generic branding or decorative accents outside status, map, event, and safety indicators.
- **Don't** duplicate navigation shortcuts on Home when they already live in the bottom nav bar (except quick-status bento entry cards).
