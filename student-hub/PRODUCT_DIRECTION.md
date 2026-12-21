# Student Hub — Product Direction & Monetization

_Last reviewed: 21 December 2026_

This document uses MyStudyLife as a market reference, not as a template. Student Hub keeps its own identity: a broader academic workspace for university students, with academic-period management, course and assessment tracking, project work, productivity tools, analytics, and an assistant connected to the student's academic context.

## 1. What to learn from MyStudyLife

MyStudyLife's current model is deliberately simple:

- The essential planner remains free: timetable, calendar, homework/tasks, exams, reminders, and access across devices.
- Its paid MSL+ tier sells convenience and extra automation rather than taking away the student's existing work: unlimited tasks, subtasks, recurring tasks, expanded AI use, calendar connections, activities, and personalization.
- The subscription unlocks across the user's devices. A seven-day trial gives immediate access; cancelling returns the account to Free while retaining the data.
- The pricing page clearly explains what changes, how cancellation works, and what happens after a downgrade.

Reference: https://mystudylife.com/msl-plus/ (US App Store prices shown there at review time: $6.99/month or $39.99/year; regional store prices vary.)

The useful product lessons are transparency, a generous free core, paid automation, cross-device entitlements, and a downgrade that never holds student data hostage.

## 2. Student Hub's positioning

**Student Hub is an academic workspace, not just a timetable or homework list.**

Its strongest differentiators should remain:
- Academic structure built around academic years, semesters, and trimesters.
- Courses, assignments, exams, grade calculations, and academic progress in one connected workspace.
- Study planning, focus sessions, personal priorities, and projects alongside academic work.
- Analytics that explain a student's workload and progress using their own recorded data.
- An assistant that can use the student's academic context to help plan and prioritize.

Do not copy MyStudyLife's name, wording, illustrations, layout, Scout branding, feature presentation, or exact limits/prices. Build around Student Hub's existing navy/emerald visual identity and university-first workflow.

## 3. Recommended plans

These are product recommendations, not implemented billing entitlements or final prices.

### Student Hub Free — the real product, free

Keep the core academic workflow useful without paying:
- Courses and academic periods.
- Timetable and Google Calendar connection.
- Assignments, personal to-dos, priorities, and exams.
- Grade calculator and standard academic overview.
- Study sessions and Pomodoro timer.
- Notes and project tracking.
- Basic analytics and dashboard summaries.
- Data export and account/data deletion controls.
- Access to existing data after any subscription ends.

Do not introduce an arbitrary five-task cap. Students should not have to delete real academic work to keep using their planner. Do not put essential reminders, basic calendar access, or ownership of their data behind a paywall.

### Student Hub Plus — advanced planning

Charge for features that create ongoing operating cost or deliver substantial extra leverage:
- Higher, clearly stated AI usage allowance (or unlimited only after real usage costs are understood).
- AI-generated weekly study plans based on courses, deadlines, exams, and available study time.
- Exam revision plans that work backwards from exam dates.
- Task breakdown into actionable subtasks and suggested rescheduling when a student falls behind.
- Advanced analytics: trends over time, workload patterns, course-level comparisons, and downloadable reports.
- More automation and personalization once those features exist and are reliable.

Potential future additions, not launch promises: timetable extraction from an image, recurring task templates, and additional calendar workflows. Keep Google Calendar as the only calendar provider in the current roadmap unless the product direction changes.

### Later: Student Hub for Institutions

Do not build or market this as a launch tier yet. A separate institutional offering could eventually include managed student onboarding, admin controls, aggregated and privacy-safe reporting, and institution-level billing. It needs real demand and privacy design first.

## 4. Pricing approach

Do not copy the US $6.99 / $39.99 price as-is. It is a competitor reference, not proof of what Moroccan or international university students will pay.

Before publishing a price:
1. Estimate the actual cost per active user, especially AI inference, database, storage, and email/notification delivery.
2. Confirm a payment provider can legally onboard a Morocco-based project, accept the target customers' payment methods, and pay out to the founder.
3. Test willingness to pay with students in the target market.
4. Compare monthly and annual options. The annual plan can offer a meaningful discount, but the monthly plan should remain accessible.
5. Show currency, renewal interval, taxes where applicable, trial terms, and cancellation rules before checkout.

A free plan plus one paid individual plan is the right starting point. Avoid multiple confusing tiers until there is evidence that different student segments need them. Do not activate auto-renewing trials until payment, cancellation, and support flows are fully working and clearly disclosed.

## 5. Subscription behaviour — requirements before launch

A paid plan must work as an account entitlement, not as a visual badge.

- Store subscription status, plan, provider customer/subscription IDs, period dates, and cancellation state in a protected backend table.
- Update entitlements only from verified payment-provider webhooks or a trusted server-side admin process.
- Never trust a browser flag, localStorage value, query parameter, or client-side plan name to grant premium access.
- Check entitlements on the server for paid AI and other metered services. A hidden button is not security.
- Make one subscription apply to the same account on every device.
- Provide a clear billing/settings screen with current plan, renewal date, cancellation route, and payment status.
- On cancellation or payment lapse, downgrade at the end of the paid period (subject to provider rules); do not delete courses, tasks, notes, grades, or projects.
- Preserve access to all user-created data. If a Free limit is ever introduced for a premium capability, make it non-destructive and explain it before downgrade.
- Provide an accessible export and account deletion path.
- Keep AI usage limits and usage accounting server-side to prevent bypass and unexpected cost.

## 6. Current implementation boundary

The current Student Hub repository contains the academic workspace and a contextual assistant with local rule-based reviews. The repository does not currently contain a subscription/pricing implementation or a payment checkout integration. Do not present a paid plan as purchasable until the backend entitlement checks, payment webhooks, cancellation handling, and support process exist.

The existing assistant should not be marketed as unlimited generative AI. First implement and test the actual AI planning capabilities behind the existing Cloudflare Worker architecture, then set usage limits based on measured cost.

## 7. Recommended build order

1. **Product foundation:** finish and verify the core academic workflows; keep the free tier valuable.
2. **AI capability:** implement one high-value workflow end-to-end — a weekly study plan using real student data, with explicit user approval before writing tasks into the planner.
3. **Usage controls:** add server-side AI usage accounting, quotas, rate limits, and clear usage feedback.
4. **Subscription foundation:** add protected entitlements, plan state, webhook verification, and downgrade handling.
5. **Pricing experience:** add a Student Hub-branded comparison page and billing settings, with transparent terms and no fake checkout buttons.
6. **Payment launch:** only after provider eligibility and payout support are verified; test successful payment, failed payment, cancellation, refund, and downgrade.
7. **Validation:** interview students and test pricing before investing in institutional or family plans.

## 8. Product principles

- Student Hub's core academic tools remain useful on Free.
- Premium sells saved time, deeper insight, and additional AI/automation capacity.
- Never punish students for having many assignments or for cancelling.
- No ads or sale of student data as a monetization strategy.
- Explain every limit before a user reaches it.
- Ask permission before AI creates, edits, or reschedules academic records.
- Do not claim a feature is available until it is implemented and tested.
