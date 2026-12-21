# Student Hub — Technical Audit and Improvement Report

**Audit date:** 21 December 2026  
**Scope:** Student Hub source files, Supabase schema/security advisories, and the previous 24-hour Supabase request-log window.  
**Verification boundary:** Source and database inspection were possible. The live application could not be rendered in a browser during this audit, so viewport screenshots, Lighthouse, and authenticated end-to-end interaction tests remain outstanding.

## 1. Application inventory

Student Hub is a single-page application built with HTML, CSS, vanilla JavaScript, Supabase JS v2, Supabase Auth, and Supabase Postgres. It does not use a frontend framework or build pipeline.

The main application uses hash-based navigation across 17 sections:

- Dashboard
- Analytics
- Courses
- Assignments
- Timetable
- Exams
- Grade Calculator
- Priorities
- To-Do List
- Study Planner
- Pomodoro
- Notes
- Notifications
- Calendar
- Academic Periods
- Projects
- Study Assistant

The project also contains sign-in/sign-up, password reset, and a service worker. Google Calendar integration is handled through a Supabase Edge Function. The Study Assistant currently uses local application logic; it should not be marketed as a generative AI service. Browser reminders are implemented; email, SMS, and WhatsApp controls are currently hidden/disabled.

Academic records are primarily stored in Supabase. Row Level Security is enabled on all 28 public tables. The seven calendar-integration support tables without user-facing RLS policies are service-side tables; they are intentionally inaccessible through ordinary client policies and should remain that way unless a carefully scoped policy is required.

## 2. Confirmed findings and implementation status

| Severity | Component | Finding / root cause | Status |
|---|---|---|---|
| Critical | Dashboard panels | Earlier inspection found competing panel CSS rules and populated render containers retaining the `empty-state` class. This caused centering, padding, sizing, and overflow rules to remain active after content was rendered. | Fixed in the prior dashboard repair. The four panels now use content-driven layouts and responsive breakpoints. Browser appearance still needs visual confirmation. |
| Critical | Browser reminders | The reminder insert omitted the required `notification_logs.event_id` field. The code also used a composite reminder key as `event_type`, although the table stores event type and event ID separately. | Fixed. Inserts now supply normalized event types and a composite event ID; the history query/parser reads both fields. |
| Critical | Browser reminders | The prior 24-hour log window contained approximately 1,078 HTTP 400 POST responses for `/rest/v1/notification_logs`. The table schema confirms `event_id` is NOT NULL, while the old insert omitted it. | Code fix committed. A post-deployment log check is still required to confirm the 400 rate has stopped. |
| High | Assignment deadlines | Assignments use a `datetime-local` input and a `timestamptz` database field. Deadline calculations and display need to respect the actual local date and time, not treat the value as a date-only field. | Corrected across assignment status, dashboard grouping, analytics, calendar placement, and reminders. |
| High | Academic data privacy | The old `studentHubData` localStorage cache was global to the site origin rather than scoped to an authenticated user. It could briefly show stale data from a different account before Supabase data loaded, or if a fetch failed. | Fixed by no longer reading or writing the unscoped academic cache. The old browser key is left untouched; no data was deleted. |
| High | Password reset | A rejected password-update request could leave the reset button disabled because the request lacked a catch path. | Fixed with error handling and a recoverable button state. |
| Medium | Sign-in accessibility | “Forgot password?” was a clickable span rather than a keyboard-operable button. Authentication tabs did not expose their pressed state. | Fixed with a real button, explicit button types, and updated `aria-pressed` state. |
| Medium | Authentication reliability | The existing-session check did not handle rejected session requests. | Fixed with an error path and user-facing recovery message. |
| Medium | Keyboard navigation | The main application had no skip link. | Added a visible-on-focus skip link and a focusable dashboard main landmark. |
| Medium | Keyboard focus | Global focus styling did not explicitly include textareas. | Added `:focus-visible` styling for textareas. |
| Medium | Date-only display | Academic periods, priorities, to-do items, and project deadlines are calendar dates. Parsing them as UTC timestamps can display the previous day in some time zones. | Added a local-calendar-date formatter and applied it to date-only values. Timestamp fields continue to use date-time formatting. |
| Medium | Maintainability | The application is concentrated in a large JavaScript file and a large stylesheet, with many responsive media-query blocks and some repeated CSS declarations. | Documented for phased refactoring; no risky wholesale rewrite was made. |
| Medium | Database operations | Supabase migration history is empty. This makes schema changes harder to reproduce and review across environments. | Not changed in this pass. Introduce versioned migrations before further schema changes. |
| Medium | Authentication security | Supabase reports that leaked-password protection is disabled. | Not changed because it is a project Auth setting requiring an explicit dashboard configuration. Enable it in Supabase Auth settings. |
| Low | Offline support | The service worker handles notification events but does not precache application assets. | No offline/PWA caching capability is claimed. Add only if offline use becomes a product requirement. |
| Low | Database indexes | Supabase reports 25 indexes as unused. | No indexes were removed. Low traffic or future query plans can make an index appear unused; review query plans and usage over a longer period first. |

## 3. Implemented changes

### Dashboard and layout
- Retained the existing Student Hub visual identity and the earlier consolidated dashboard-panel repair.
- Kept panel heights content-driven instead of clipping content into fixed-height cards.
- Preserved the existing schedule, assignment, priority, and to-do renderers and their controls.
- Kept the responsive dashboard layout: two columns on wider screens and a single column at the tablet breakpoint, with additional stacking on narrow screens.
- Preserved the existing dashboard data and did not seed or replace user records.

### Date and deadline correctness
- Assignment deadlines are treated as timestamps because the form is `datetime-local` and the database column is `timestamp with time zone`.
- A deadline later today remains upcoming; a deadline earlier today is overdue.
- Dashboard cards display assignment date and time in the user's local time zone.
- Calendar placement uses the local calendar date of the timestamp.
- Reminder checks skip deadlines that have already passed.
- Date-only academic periods, priorities, to-do items, and project dates use local calendar-date formatting.
- Analytics now uses the same timestamp semantics for overdue assignments.

### Reminder reliability
- Reminder records now populate the required `event_id`.
- `event_type` is stored as `assignment` or `exam`.
- The event ID includes the source record, reminder offset, and local reminder day so each reminder occurrence can be checked before sending.
- The scheduled timestamp is stable for the reminder day, allowing the existing unique index to help prevent duplicate sends from two tabs.
- Notification history now fetches and interprets `event_id`.

### Authentication, privacy, and accessibility
- Academic records now start with empty in-memory state and load from Supabase after authentication.
- The legacy unscoped `studentHubData` localStorage value was not deleted or migrated; application code no longer reads or overwrites it.
- Password reset failures no longer leave the submit button stuck.
- Sign-in password recovery is keyboard-operable.
- Authentication tab state is exposed through `aria-pressed`.
- Added a skip link and explicit focus styling for textareas.

## 4. Supabase security and health review

- All 28 public tables have Row Level Security enabled.
- Seven calendar-integration support tables have no client policies. This is consistent with service-role-only access; do not add broad client policies to silence the informational linter finding.
- No public views were found.
- The `update_timetable_group` RPC is not SECURITY DEFINER; it checks `auth.uid()`, validates the schedule payload, and scopes updates to the authenticated user's schedule group.
- The two SECURITY DEFINER functions inspected use restricted search paths and explicit schema references.
- The browser contains the Supabase publishable key, which is expected to be public. No service-role key was found in the inspected frontend files.
- Calendar OAuth is handled server-side; the Edge Function validates the user for authenticated operations and uses server-side secrets for provider credentials/token handling.
- Supabase's security advisor reports leaked-password protection disabled. Enable it.
- Supabase reports 25 unused indexes. Do not drop them without checking query plans and a representative usage period.
- Supabase migration history returned no entries. Start tracking schema changes as migrations.

## 5. Performance and maintainability observations

Current source sizes are approximately:
- `index.html`: 121 KB
- `styles.css`: 235 KB
- `script.js`: 310 KB
- `auth.js`: 6.8 KB

The stylesheet contains roughly 2,285 rule blocks, 112 media-query blocks, and 32 `!important` declarations. The main script has 69 `innerHTML` assignments and 186 `escapeHTML` call sites; no `eval()` or inline HTML event handlers were found in the inspected files.

The previous 24-hour Supabase log window showed about 10,852 successful `/auth/v1/user` requests. This is a signal to review repeated `getCurrentUser()` calls and reminder polling, not proof of a bottleneck by itself. Optimize only after measuring page-load and query behavior with real usage.

The Supabase JS CDN URL currently follows the broad `@2` major-version tag rather than a pinned minor/patch version. Pin and periodically update a tested version as part of dependency maintenance.

## 6. Improvement roadmap

### Critical repairs — completed in source
1. Dashboard panel overflow and stale empty-state styling.
2. Reminder-log inserts missing a required field.
3. Assignment deadline logic and local-time display consistency.
4. Preventing unscoped academic localStorage data from being loaded across accounts.

### High-priority next work
1. Verify the live dashboard visually at 320, 375, 425, 768, 1024, 1280, 1440, and 1920 px.
2. Recheck Supabase logs after deployment and confirm notification-log HTTP 400 responses have stopped.
3. Enable leaked-password protection in Supabase Auth.
4. Add versioned database migrations and a small automated test suite.
5. Review repeated authenticated-user lookups and reminder polling using measured request traces.

### Medium-priority refinements
1. Split the monolithic JavaScript into focused modules only after tests exist.
2. Consolidate repeated CSS into component-level sections and design tokens without changing the visual identity.
3. Add a user-controlled data export/backup and safe restore path. No general academic-data backup/restore UI was found in the inspected app.
4. Audit modal focus management, error announcements, contrast ratios, and screen-reader behavior with actual assistive-technology testing.

### Optional future enhancements
- Keyboard shortcuts, if students request them.
- More advanced weekly workload views, if the current dashboard/calendar does not answer the need.
- Additional notification channels only after their backend delivery and consent flows are implemented.
- Generative AI only after privacy, cost controls, and server-side usage limits are designed. The current Study Assistant is rule-based.

## 7. Tests and verification

### Executed successfully
- JavaScript syntax parsing for `script.js` and `auth.js`.
- Inline JavaScript syntax parsing for the password-reset page.
- CSS brace-balance check.
- Duplicate HTML ID check: none found.
- Button type check: all 84 buttons in the main page have an explicit type.
- Dashboard assignment-status tests:
  - future deadline later today → due soon
  - deadline earlier today → overdue
  - tomorrow → due soon
  - eight days away → upcoming
  - invalid date → no-date
- Dashboard assignment-item tests for future-today, past-today, and tomorrow labels.
- Mocked reminder-flow test: insert includes `event_type` and required `event_id`; a browser notification is generated.
- Static check that academic data is no longer loaded from or written to the legacy unscoped cache.
- Cache-buster checks for the updated main script, stylesheet, and authentication script.

### Not executed
- Live browser rendering or screenshot comparison.
- The eight requested viewport tests.
- Lighthouse or Core Web Vitals measurement.
- Authenticated end-to-end CRUD tests against a real user account.
- Screen-reader testing and automated WCAG contrast measurement.
- Post-deployment verification of the notification-log error rate.

## 8. Final quality checklist

| Area | Status |
|---|---|
| Desktop layout | CSS repair implemented; visual test pending |
| Tablet layout | Responsive rules present; visual test pending |
| Mobile layout | Responsive rules present; visual test pending |
| Navigation | 17 routes mapped; skip link added; browser interaction test pending |
| Tasks | Supabase-backed implementation inspected; end-to-end test pending |
| Assignments | Deadline logic corrected and unit-tested; CRUD browser test pending |
| Schedule | Existing validation and ownership-scoped writes inspected; browser test pending |
| Data persistence | Supabase is authoritative; unscoped academic cache no longer used |
| Accessibility | Skip link, focus visibility, and authentication controls improved; WCAG audit incomplete |
| Performance | Source/log review completed; Lighthouse measurement pending |
| Security | RLS and key handling reviewed; leaked-password protection still needs enabling |
| Maintainability | Findings documented; modularization and migrations remain roadmap work |

## 9. Important data-safety note

No Supabase records were inserted, updated, or deleted during this audit. No database schema changes were made. The existing legacy `studentHubData` browser-storage value was left untouched; the application simply no longer reads or writes it. If that old key contains unsynced records from a legacy version, review/export them before clearing browser storage.


## 10. Follow-up: SVG icon consistency and test checklist

After the initial audit report, the decorative symbol/emoji placeholders across the application were replaced with a consistent inline SVG icon set using the same stroke-based visual language as the sidebar.

- Replaced 106 static icon spans in the main HTML.
- Converted the remaining four dashboard metric-card glyphs to SVG.
- Updated dynamically rendered icons in the schedule, exam, priority, task, assignment, course, grade, notification, study, note, and project views.
- Updated the theme toggle to render sun/moon SVG icons.
- Added shared SVG sizing rules while preserving the existing icon containers, colors, and surrounding layout.
- Decorative SVGs use `aria-hidden="true"`; nearby visible text continues to provide the accessible label.
- Updated asset cache versions so browsers can fetch the new stylesheet and script.

A reusable manual test checklist has also been added at `student-hub/TESTING_CHECKLIST.md`. It contains 224 checkboxes covering setup, all eight viewport widths, each application section, CRUD operations, deadlines, data persistence, account isolation, accessibility, performance, and release sign-off.

Static verification after the icon update:
- Main JavaScript syntax check passed.
- No remaining decorative glyph placeholders were found in the main HTML icon containers or JavaScript-rendered icon markup.
- CSS brace balance remains zero.
- No duplicate HTML IDs were found.
- Browser rendering and visual inspection are still pending; SVG replacement has not been represented as a completed visual QA pass.
