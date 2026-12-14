# AI Desk setup and operating guide

The AI Desk adds a role-aware assistant to The Aspirant's Desk.

## Included

- Dedicated, full-page Anbuu workspace in the main website navigation (not a floating popup), with a learner progress sidebar and an in-page Revision Planner tab.
- Supabase Edge Function `ai-assistant`; browser code never receives provider API keys.
- Server-side account authentication and role lookup from `public.profiles`.
- Learner, mentor and admin prompt modes.
- A 20-message-per-user-per-UTC-day quota enforced in a private schema.
- Persistent learner-owned Anbuu lesson history (subject, topic, level, and in-progress/paused/completed status), with pause, resume, reopen, and completion controls. Only lesson metadata is stored; chat transcripts are not saved.
- The learner progress report includes all-time lesson counts by status and the five most recently updated lesson records, alongside mock-test and mistake-topic summaries. These counts are filtered to the authenticated learner on the server.
- Marking a guided lesson complete atomically adds one learner-owned revision task to Anbuu's pending task list. The task uses a deterministic lesson-based ID, so repeated completion requests do not create duplicates; reopening and completing the lesson again reactivates the same task. The same task is also listed in the Revision Planner, where it can be marked done or reopened.
- Lesson-history records are accessible only through the authenticated `ai-assistant` Edge Function; direct `anon` and `authenticated` table grants are revoked and RLS remains enabled.
- Interactive Anbuu uses Gemini only. It stops on quota, rate-limit or provider errors; it does not use Groq, paid fallback, automatic retries or model switching.
- AI-generated MCQs use the site's question JSON fields and are explicitly drafts, not approved/published questions.

## Required provider secrets

Open Supabase Dashboard → Project `theaspirantsdesk` → Edge Functions → Secrets and configure:

- `GEMINI_API_KEY` — required for interactive Anbuu chat and Mains evaluation.

The deployed Anbuu Edge Function pins `gemini-3.8-flash`; its model is not overridden by a browser setting or optional environment variable. The admin-only **Test AI connection** action sends a generation request and checks that Gemini returns usable text; an HTTP success without generated text is not counted as a successful test.

Interactive Anbuu uses Gemini as its only provider. On free-quota limits, rate limits or provider errors it stops and reports the problem. It does not use Groq, a paid provider, automatic retries or model switching. The 20-message limit is enforced per account per UTC calendar day in the private quota table. Provider availability and free-tier terms are controlled by Google and can change; this configuration does not guarantee permanent free availability or $0 usage.

The Supabase runtime supplies the project's Supabase URL and server keys. Do not put provider keys, service-role keys, or private keys in `index.html`, `config.js`, GitHub commits, or browser storage.

## Daily PIB automation secrets

The scheduled PIB workflow is separate from the chat Edge Function and reads GitHub Actions repository secrets. Open the repository's Settings → Secrets and variables → Actions and add:

- `GEMINI_API_KEY` — optional primary provider for PIB explanations.
- `GROQ_API_KEY` — optional fallback provider.

These are separate secret stores. Supabase Edge Function Secrets need only `GEMINI_API_KEY` for interactive Anbuu. GitHub Actions may use `GEMINI_API_KEY` plus optional `GROQ_API_KEY` for the separate scheduled PIB updater, which has its own Gemini-first/Groq-fallback behaviour. Groq is not used by interactive Anbuu. Do not put either key in `config.js`, `index.html`, or a committed workflow file. If no GitHub Actions provider key is configured, the PIB updater still saves official headlines and source links but leaves the AI explanation fields at their safe fallback text.

## Role assignment

New accounts default to `learner`. The current administrator account was checked and is already assigned `admin`.

To assign a trusted, approved mentor account, use Supabase SQL Editor as the project owner and substitute the mentor account's email address locally:

```sql
UPDATE public.profiles
SET role = 'mentor'
WHERE id = (
  SELECT id FROM auth.users
  WHERE lower(email) = lower('MENTOR_ACCOUNT_EMAIL')
);
```

The `role` column cannot be changed by normal authenticated browser requests. Do not grant mentor/admin roles to untrusted accounts. The assistant verifies the role from the database on every request; it does not trust a role supplied by the browser.

## Daily quota

The quota is 20 messages per account per UTC calendar day. Usage is stored in `private.ai_daily_usage`; ordinary authenticated users cannot read or modify this table. Requests made while no provider key is configured do not consume quota.

## What each mode does

- Learner: explanations, study planning, revision priorities based on available saved study-state/test summaries, and formative answer feedback.
- Mentor: study plans and feedback based on de-identified progress summaries explicitly supplied in the chat. This first release does not let mentors browse other learners' private accounts.
- Admin: drafts MCQs in the repository's `id, subject, difficulty, q, a, w, e, status, reference_hint, review_note` format, chapter notes and source-based UPSC angles. It does not publish or commit content.

AI responses can be wrong. Verify all factual claims, official PYQs, answer keys and references before publication. Do not submit names, email addresses, passwords, confidential learner records or other personal information.

## Local development

The widget is loaded by `index.html` from:

- `assets/css/ai-desk.css`
- `assets/js/ai-desk.js`

The Edge Function source is `supabase/functions/ai-assistant/index.ts`. The database migration files are under `supabase/migrations/`.

The production website is not updated until the pull request is reviewed and merged and GitHub Pages finishes deploying. After deployment, sign in with each test role and check the browser console and the Edge Function logs. Verify quota exhaustion and provider fallback with test accounts before inviting learners.

## Known limitations in this first release

- The assistant now retrieves a small set of relevant published question-bank records and matching entries from `data/current-affairs.json` and `data/pib.json` for each request. Retrieval uses topic keywords, caches public source files for five minutes per warm Edge Function instance, and is not a full-text search engine; it does not yet index every lesson, textbook, library document, PDF or all UPSC official PYQ papers. Supply source text when a topic is not found.
- Learner chat context uses a de-identified study summary, the 12 newest saved mistake entries, and up to five recent test-result records. The separate progress report can display up to 30 test results. Mistake-topic insights depend on the saved entries containing `subject` and/or `topic`; missing fields are not inferred.
- Mentor-to-learner private progress access and automated content publishing are intentionally not enabled.


## Anbuu personal mentor

The learner experience is branded as Anbuu and adds a structured teaching workflow:

- Summarises multiple doubts before teaching, asks for clarification only when necessary, and teaches in short stages with understanding checks.
- Builds realistic study plans and assigns 1–3 manageable tasks.
- Opens a fresh session by referring to the learner's saved pending tasks.
- Provides three chat shortcuts: make a study plan, summarise doubts, and give today's tasks.
- Shows the active plan, pending/completed tasks, and recurring doubts in a progress sidebar.

### Persistent state and privacy

The table `private.anbuu_mentor_state` stores one row per learner: `active_study_plan`, `doubt_log`, `pending_tasks`, and `updated_at`. The live database review on 14 December 2026 found RLS disabled on this table. However, the `private` schema does not grant `USAGE` to `anon`, and neither `anon` nor `authenticated` has table privileges; `service_role` has access. The Supabase security advisor still flags disabled RLS as a defense-in-depth issue. Owner review is required before changing its policies; do not assume RLS is enabled. The authenticated `ai-assistant` Edge Function verifies the caller, checks the database-assigned role, and filters every state read/write by the caller's user ID. Browser clients cannot read or write the table directly. The UI receives only that learner's state. Task completion is saved immediately.

The model emits a machine-readable state block that the Edge Function validates and strips before returning the visible answer. Invalid or missing state blocks are ignored; existing saved state is retained. Do not place learner names or contact details in doubt logs or task descriptions.

### Smoke test

1. Sign in with a learner account and open Anbuu. Confirm the saved state loads and the welcome message reflects pending tasks.
2. Use **Make Me a Study Plan** and complete a plan. Confirm it appears in the sidebar.
3. Ask two related questions. Confirm Anbuu summarises the doubts before explaining.
4. Ask for today's tasks. Mark one task complete and reload the page; confirm its completed status persists.
5. Sign out and sign in as a different learner test account. Confirm the first learner's plan, tasks, and doubts are not visible.
6. Confirm mentor/admin roles still receive their existing role-specific assistant and do not receive learner state.

The provider free-tier limits and model availability are controlled by the provider; a permanent $0 operating cost is not guaranteed.


## Anbuu learning history and weekly progress

The learner-only `get_progress` action returns the signed-in learner's last 30 saved mock-test results, a seven-day summary compared with the preceding seven days, and recurring topic mistakes from that learner's saved mistake log. The Edge Function filters every query by the authenticated user ID and does not expose this data to mentor/admin roles through the learner endpoint.

The Anbuu sidebar displays the latest eight tests, weekly test count/average and correct-wrong-skipped totals, the week-over-week average change when both periods have scored tests, and up to six topics with the most recorded mistakes. Topic weaknesses are shown only when topic-level mistakes have actually been saved; the assistant must not infer weak areas from missing data. This is formative tracking, not a formal ability assessment.


## Anbuu revision planner tab

The learner sidebar separates the existing progress dashboard from a dedicated Revision Planner tab. The planner ranks only topics present in the learner's own recorded mistake log, shows a suggested spaced-review sequence, and offers a one-click action to ask Anbuu to create and save revision tasks. If no topic-level mistakes exist, it displays an explicit empty state rather than inventing priorities. Review intervals are guidance, not a performance prediction.


## Dedicated Anbuu main-navigation page

Anbuu is a full-page workspace reached from its own AI Learning Companion sidebar entry. It includes a branded introduction, capability highlights, full-page chat workspace, quick prompts, learner overview and the separate Revision Planner tab. Access remains authenticated; learner-specific progress is shown only for learner-role accounts. The floating launcher is removed so the assistant is no longer a popup-only feature.

- Anbuu uses up to eight guided lessons as private, de-identified context for chat guidance. Active and paused lessons are prioritised alongside the newest records, so a learner's current lesson is not hidden by a run of recently completed lessons. The Overview derives up to three actionable next steps from pending tasks, in-progress or paused lessons, completed lessons, and tagged practice mistakes. It does not infer mastery from a completed lesson.
