# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Static HTML/CSS/JS Progressive Web App (PWA) — zero build step, 0 kr hosting target (e.g., GitHub Pages or Netlify).

## Users
- **Participating university teams (in the paddock / on track):** Need quick, reliable access to scrutineering status (Mechanical, Electrical, Accumulator, Driverless), venue orientation, schedule updates, and fast answers to competition questions on their phones.
- **Visitors, alumni, and volunteers on site:** Need event map navigation around Ljungbyhed Raceway, upcoming schedule highlights, and instant answers to practical questions (directions, parking, dates, volunteering) in Swedish or English.

## Product Purpose
Provide a simple, fast, mobile-first event companion app for **Formula Student Nordics** (19–24 July 2027 at Ljungbyhed Raceway, Sweden) that reduces repetitive questions to the event management team by combining an AI event assistant with live event essentials (map, scrutineering status, and upcoming schedule). Success means attendees and teams get accurate answers and status checks in seconds on mobile, while management only receives genuinely unanswered or urgent questions via email escalation.

## Positioning
Direct integration with a live, management-editable Google Doc FAQ via a self-hosted n8n + Gemini workflow that strictly avoids guessing—automatically routing confirmed answers directly to the app and escalating anything missing or undecided (`"No information available"`) to event management.

## Operating Context
- **Event:** Formula Student Nordics (formerly Nordic Test Event / NTE), transitioning from a pre-season test event to an official Formula Student competition (Static & Dynamic Events).
- **Venue:** Ljungbyhed Raceway (Ljungbyheds Motorbana / Ljungbyhed Airport), Thulinvägen 23–25, 264 51 Ljungbyhed, Sweden.
- **Organizer:** Lund Formula Student (LFS), in collaboration with Ljungbyhed Motorbana and MOM Events & Förarcoaching AB. Contact: `info@FSNordics.com`.
- **Languages:** The competition is run in English; attendees ask questions in both Swedish and English.
- **Backend & Live Data:** Self-hosted n8n instance reading the live Google Doc **Event FAQ AI Agent** and escalating unanswered questions via SMTP email.

## Capabilities and Constraints
- **Core features (v1):**
  1. **Event Map:** Interactive venue map of Ljungbyhed Raceway with clickable zones and navigation link.
  2. **AI Chat:** Direct chat connected to the n8n webhook (`POST`), showing answers and clear escalation status when `has_answer` is `false`.
  3. **Scrutineering Status:** Status tracking across four stations: **Mechanical**, **Electrical**, **Accumulator**, and **Driverless**.
  4. **Upcoming Events:** Filterable schedule of upcoming competition and visitor activities.
- **Budget constraint:** Free or near-free to build and operate (0 kr hosting, free Gemini tier, self-hosted n8n, Google Docs FAQ).
- **Explicitly undecided facts:**
  - Live data source for Scrutineering Status (v1 starts with editable local data; future option for Google Sheets or Supabase).
  - Exact 2027 scrutineering schedule, registration window, registration fee, classes, camping, catering, and public ticket details (currently marked `"No information available"` in the live FAQ doc).
  - Final production public URL for the n8n webhook once exposed beyond the local network.

## Brand Commitments
- **Name:** Formula Student Nordics (FSN).
- **Voice:** Helpful, concise, clear, and factual in both Swedish and English; never fabricate times, fees, or rules.
- **Binding visual reference:** User-provided dark-mode mobile UI concept (`media_1796131539397_2cad4fd9.jpg` — to be translated into DESIGN.md during visual build).

## Evidence on Hand
- Live FAQ Google Doc: **Event FAQ AI Agent** containing confirmed 2027 dates (19–24 July 2027), venue address, driving/airport/public transit directions, FSG 2027 ruleset link, contact (`info@FSNordics.com`), alumni volunteer roles, and previous NTE teams/partners.
- Local workspace backup: `Formula_Student_Nordics_FAQ.md` and `event-chatbot-n8n.json`.
- Working, tested n8n workflow verified for both answered and escalated paths.
- **Absences not to fabricate:** Official 2027 team list beyond Lund Formula Student, confirmed 2027 sponsor list, exact daily timetable, and official venue CAD/PDF map image (placeholder schematic map until official map asset is provided).

## Product Principles
1. **Truth over guesswork:** Surface only verified event facts; clearly escalate unknown or undecided questions to management.
2. **Mobile-first on-track utility:** Optimize for quick one-handed scanning in the paddock and around the airfield.
3. **Zero-friction maintenance:** Organizers update event info in Google Docs or simple data files without touching complex infrastructure.
4. **Keep it simple and free:** Avoid unnecessary frameworks, paid SaaS lock-in, or heavy build pipelines.

## Accessibility & Inclusion
- Bilingual readiness (Swedish and English queries supported seamlessly in AI chat; English competition terminology preserved for Scrutineering and Formula Student events).
- High-contrast readability for outdoor/daylight mobile use at a raceway.
