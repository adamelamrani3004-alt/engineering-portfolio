# Student Hub — Testing Checklist

Use this checklist to test the deployed application after each meaningful update. Mark an item only after completing it. Record failures in the Notes section with the browser, viewport, steps to reproduce, expected result, and actual result.

**Live application:** https://adamelamrani3004-alt.github.io/engineering-portfolio/student-hub/  
**Test date:** __________  
**Browser and version:** __________  
**Device / operating system:** __________  
**Test account:** Dedicated test account only  
**Build / commit tested:** __________

## 1. Before testing

- [ ] Open the live application and hard-refresh with Ctrl + F5.
- [ ] Confirm the latest CSS and JavaScript assets load without 404 errors.
- [ ] Open browser Developer Tools and check Console for uncaught errors.
- [ ] Check Network for failed HTML, CSS, JavaScript, Supabase, or Edge Function requests.
- [ ] Use a dedicated test account; do not create test records in an account containing important academic data.
- [ ] Record the current test account data before beginning destructive tests.
- [ ] Confirm the application identifies the signed-in account correctly.

## 2. Responsive layout

Test each width. Check the full page, not only the dashboard.

### Required viewport widths

- [ ] 320 px — narrow mobile
- [ ] 375 px — common mobile
- [ ] 425 px — large mobile
- [ ] 768 px — tablet portrait
- [ ] 1024 px — tablet landscape / small laptop
- [ ] 1280 px — laptop
- [ ] 1440 px — desktop
- [ ] 1920 px — wide desktop

### At every width

- [ ] No unintended horizontal page scrolling.
- [ ] No text overlapping, clipping, or escaping cards.
- [ ] No card content compressed into narrow columns.
- [ ] Card heights grow to fit content.
- [ ] Buttons and inputs remain visible and usable.
- [ ] Long titles, course names, and dates wrap naturally.
- [ ] Modal content fits the viewport and remains scrollable when needed.
- [ ] Sidebar/navigation remains usable and does not cover essential content.
- [ ] Focus indicators remain visible.
- [ ] Touch targets are comfortable on mobile.

## 3. Dashboard

- [ ] Dashboard loads with real account data.
- [ ] Today's Schedule displays the correct day and scheduled activities.
- [ ] Schedule entries show available subject/activity, start/end time, location, and status.
- [ ] Ongoing, upcoming, and completed schedule entries are distinguishable.
- [ ] Schedule statistics match the displayed entries.
- [ ] Empty schedule state appears when there are no classes today.
- [ ] Upcoming Assignments displays the correct pending assignments.
- [ ] Assignment titles, course names, deadlines, and statuses are readable.
- [ ] Overdue assignments are visually distinguishable.
- [ ] Priority Focus displays active priorities in the expected order.
- [ ] Priority labels and due dates remain associated with the correct items.
- [ ] My To-Do List displays pending tasks and completion controls.
- [ ] Completing a dashboard task updates its state and statistics.
- [ ] Dashboard links open the correct sections.
- [ ] Weekly Momentum values match the underlying records.
- [ ] Quick Access cards open the correct sections.
- [ ] Empty states are useful and do not show misleading actions.

## 4. Navigation and application shell

- [ ] Every sidebar navigation item opens the correct section.
- [ ] Active navigation state follows the current section.
- [ ] Sidebar collapse/expand works.
- [ ] Sidebar state remains correct after refresh, if persistence is intended.
- [ ] Mobile navigation opens and closes correctly.
- [ ] Browser Back and Forward navigate between visited sections correctly.
- [ ] Direct links with a section hash open the correct section.
- [ ] Refreshing a deep link preserves the intended section.
- [ ] Invalid or unknown hashes fail safely.
- [ ] Skip link moves keyboard focus to the main content.
- [ ] Theme toggle changes the theme and its icon/label correctly.

## 5. Courses

- [ ] Create a course with valid information.
- [ ] Required-field validation prevents incomplete records.
- [ ] Edit a course and confirm the updated values are shown.
- [ ] Delete a test course and confirm the correct record is removed.
- [ ] Course search/filter works, if displayed.
- [ ] Course associations appear correctly in assignments, grades, timetable, exams, notes, and projects where supported.
- [ ] Empty and no-search-results states are clear.

## 6. Assignments

- [ ] Create an assignment with a future date and time.
- [ ] Edit its title, course, deadline, and supported fields.
- [ ] Mark it complete and reopen it.
- [ ] Delete a test assignment after confirming the prompt.
- [ ] Search, filters, and sorting return the expected records.
- [ ] Missing due dates are handled clearly.
- [ ] Invalid date values do not crash the section.
- [ ] A deadline later today is not marked overdue.
- [ ] A deadline earlier today is marked overdue.
- [ ] A deadline tomorrow is shown as upcoming.
- [ ] Date and time display in the browser's local time zone.
- [ ] Dashboard, assignment list, calendar, analytics, and reminders agree on deadline status.
- [ ] Assignment statistics update after create, edit, completion, and deletion.

## 7. Timetable and Today's Schedule

- [ ] Create a timetable entry.
- [ ] Edit an individual entry.
- [ ] Edit a recurring/group schedule where supported.
- [ ] Delete an entry and confirm the correct entry/group is affected.
- [ ] Invalid start/end times are rejected.
- [ ] End time must be later than start time.
- [ ] Day-of-week and time display are correct.
- [ ] Schedule entries are displayed on the correct day.
- [ ] Current, upcoming, and completed status changes at the expected time.
- [ ] Completed/remaining schedule counts match valid entries.
- [ ] Schedule data remains correct after refresh.

## 8. Exams

- [ ] Create an exam with a valid date and time.
- [ ] Edit and delete a test exam.
- [ ] Exam type and course association display correctly where supported.
- [ ] Upcoming, next-seven-days, and past/completed statistics are correct.
- [ ] Invalid or missing exam dates are handled safely.
- [ ] Exam reminders use the correct event and deadline.
- [ ] Empty and filtered states are correct.

## 9. Grades and Grade Calculator

- [ ] Add an assessment result with valid score, maximum score, and weight.
- [ ] Reject scores below zero or above the maximum.
- [ ] Reject zero/negative maximum scores.
- [ ] Reject invalid or out-of-range weights.
- [ ] Edit and delete a test assessment.
- [ ] Weighted course average matches a hand calculation.
- [ ] Incomplete assessment weights are clearly identified.
- [ ] Course grade summaries update after changes.
- [ ] Empty-state and no-results messages are correct.

## 10. Priorities

- [ ] Create a high-, medium-, and low-priority item.
- [ ] Edit each supported field.
- [ ] Mark a priority complete and reopen it.
- [ ] Delete a test priority.
- [ ] Sorting and filters return the expected results.
- [ ] Overdue and due-today states are correct.
- [ ] Dashboard Priority Focus reflects the changes.
- [ ] Empty and no-results states are correct.

## 11. To-Do List

- [ ] Create a task with and without a due date.
- [ ] Edit task title and supported details.
- [ ] Complete and reopen a task.
- [ ] Delete a test task.
- [ ] Search, filters, and sorting work.
- [ ] Overdue and due-today states are correct.
- [ ] Completion totals and progress indicators update correctly.
- [ ] Dashboard task controls update the full To-Do List.
- [ ] Empty and no-results states are correct.

## 12. Study Planner and Pomodoro

- [ ] Create a study session with a valid date, time, duration, and course where supported.
- [ ] Edit and delete a test session.
- [ ] Mark a session complete and confirm progress updates.
- [ ] Past/upcoming filters use the correct dates.
- [ ] Invalid duration and date values are rejected.
- [ ] Start, pause, resume, and reset the Pomodoro timer.
- [ ] Focus and break durations follow the configured settings.
- [ ] Timer completion triggers the expected in-app/browser feedback.
- [ ] Leaving and returning to the section does not create duplicate timers.

## 13. Notes and Projects

### Notes
- [ ] Create a note.
- [ ] Edit its title, content, and supported course association.
- [ ] Delete a test note.
- [ ] Search and filters work.
- [ ] Long note content remains readable.
- [ ] Empty and no-results states are correct.

### Projects
- [ ] Create a project with a title and supported details.
- [ ] Edit and delete a test project.
- [ ] Add, edit, complete, and delete project checklist tasks.
- [ ] Project progress matches completed tasks or the documented progress rule.
- [ ] Due-soon and overdue project indicators are correct.
- [ ] Project filters and search work.
- [ ] Empty and no-results states are correct.

## 14. Calendar and Google Calendar

- [ ] Calendar opens at the correct current date.
- [ ] Previous/next month and date navigation work.
- [ ] Assignments, exams, study sessions, and supported events appear on the correct dates.
- [ ] Selecting a calendar event opens the correct details/action.
- [ ] Create, edit, and delete supported personal calendar events.
- [ ] Date-only and timestamp events do not shift to the wrong day.
- [ ] Google Calendar connection flow handles success, cancellation, and errors.
- [ ] Sync direction/mode settings are clear.
- [ ] Export category settings save correctly.
- [ ] Disconnecting Google Calendar behaves safely.
- [ ] No provider credentials or tokens appear in browser logs or page source.

## 15. Notifications

- [ ] Browser notification permission status is displayed correctly.
- [ ] Requesting permission works when permission is undecided.
- [ ] Denied and unsupported permission states are explained.
- [ ] Reminder preferences save and reload correctly.
- [ ] Assignment and exam reminders are associated with the correct source record.
- [ ] Past deadlines do not trigger new reminders.
- [ ] Duplicate reminders are not generated by multiple open tabs.
- [ ] Notification history displays event type, timing, channel, and status correctly.
- [ ] Failed reminders display a useful error state.
- [ ] Browser notification click/focus behavior works.
- [ ] Supabase logs show no recurring HTTP 400 errors for notification-log inserts.

## 16. Analytics and Study Assistant

- [ ] Analytics totals match the underlying academic records.
- [ ] Date filters include the expected records.
- [ ] Course comparisons and progress charts use the correct datasets.
- [ ] Empty charts explain why no data is available.
- [ ] Analytics labels distinguish different progress measures.
- [ ] Study Assistant recommendations reflect the current account's data.
- [ ] Study Assistant handles missing or incomplete data without misleading claims.
- [ ] No unimplemented generative-AI capability is presented as available.

## 17. Academic Periods

- [ ] Create academic periods with valid start/end dates.
- [ ] Reject invalid date ranges.
- [ ] Reject overlapping periods.
- [ ] Edit periods and confirm associated course data remains correct.
- [ ] Confirm the current period and year-progress display.
- [ ] Refresh and verify periods persist.
- [ ] If a multi-step save fails, verify that existing periods are not partially lost.

## 18. Authentication and account isolation

- [ ] Sign in with a valid test account.
- [ ] Invalid credentials produce a clear error.
- [ ] Sign out successfully.
- [ ] Password recovery can be opened and submitted.
- [ ] Invalid/expired reset links are handled safely.
- [ ] Password update success and failure states are clear.
- [ ] A logged-out visitor cannot access authenticated sections.
- [ ] Account A data is not shown after signing out and signing into Account B in the same browser.
- [ ] A failed data request does not cause stale records from another account to appear.
- [ ] No service-role key, OAuth secret, or private token is exposed in frontend assets.

## 19. Persistence and data integrity

- [ ] Create a test record, refresh, and confirm it persists.
- [ ] Edit a test record, refresh, and confirm the edit persists.
- [ ] Complete a test task, refresh, and confirm its state persists.
- [ ] Delete a test record and confirm it remains deleted after refresh.
- [ ] Network/API errors are shown without falsely confirming a save.
- [ ] Repeated clicks do not create duplicate records.
- [ ] Empty data and malformed responses are handled safely.
- [ ] Data from another account is never displayed.
- [ ] No real academic records are deleted during testing.

## 20. Accessibility

- [ ] Navigate the entire app using only the keyboard.
- [ ] Tab order follows the visual and logical reading order.
- [ ] Focus is visible on links, buttons, inputs, selects, and textareas.
- [ ] Enter/Space activates appropriate controls.
- [ ] Modals move focus inside when opened and return focus when closed.
- [ ] Forms have persistent labels.
- [ ] Required fields and validation errors are announced clearly.
- [ ] Status is not communicated by color alone.
- [ ] Text remains usable at 200% browser zoom.
- [ ] Screen-reader names are meaningful; decorative SVG icons are hidden from assistive technology.
- [ ] Contrast is checked for body text, muted text, badges, buttons, and focus indicators.

## 21. Performance and browser errors

- [ ] Record Lighthouse Performance, Accessibility, Best Practices, and SEO scores.
- [ ] Record Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) where available.
- [ ] Check for repeated unnecessary Supabase requests.
- [ ] Check for duplicate event listeners and multiple active timers.
- [ ] Check for failed or oversized assets.
- [ ] Check that the page remains responsive while navigating and filtering.
- [ ] Check browser Console for errors and unexplained warnings.
- [ ] Check Network for unexpected 4xx/5xx responses.

## 22. Release sign-off

- [ ] All Critical issues are resolved.
- [ ] No known data-loss issue remains.
- [ ] No cross-account data exposure is observed.
- [ ] Required CRUD workflows pass.
- [ ] All eight viewport widths pass.
- [ ] Keyboard navigation passes the agreed accessibility checks.
- [ ] No new console errors are introduced.
- [ ] Notification-log errors have been rechecked in Supabase.
- [ ] Changes are committed and the tested commit is recorded above.
- [ ] Remaining failures and limitations are documented.

## Test notes and defects

For each failure, record:

- **Test ID / section:**
- **Viewport and browser:**
- **Steps to reproduce:**
- **Expected result:**
- **Actual result:**
- **Screenshot / console or network evidence:**
- **Severity:** Critical / High / Medium / Low
- **Status:** Open / Fixed / Retest required

---

## Suggested testing order

1. Start with the dashboard at all eight widths.
2. Test navigation and account isolation.
3. Test assignments, tasks, priorities, timetable, and exams.
4. Test dates and statistics at midnight and same-day boundaries.
5. Test persistence and error handling.
6. Test calendar, notifications, grades, planner, notes, and projects.
7. Finish with keyboard accessibility, Lighthouse, and release sign-off.
