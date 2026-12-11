# SatGuide.app (local build, NOT published)

Next.js 14 + Tailwind + Supabase. Built from the SatGuide concept brief. Nothing here is deployed, no domain is bought, and no paid service is used.

## Run locally
1. `npm install`
2. Create a free Supabase project. In the SQL editor run, in order:
   `supabase/migrations/0001_profiles.sql`, `0002_content_and_progress.sql`, then `0003_features.sql`.
3. Auth → Providers: enable Email and Google. Add redirect URL `http://localhost:3000/auth/callback`.
4. `cp .env.example .env.local` and fill in the Supabase URL, anon key and service-role key (keep the service-role key secret).
5. `npm run seed` loads 48 original sample questions and two short demo mocks (free users get 1 mock, paid users get both).
6. `npm run dev` → http://localhost:3000
7. Make yourself admin: in Supabase run `update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';`
8. `npm test` runs the logic tests (scoring, grading, calculator, seed validation).

## Payments (Paddle sandbox, free)
Create a Paddle sandbox account, two recurring prices (monthly, yearly), a client-side token, and a webhook pointing to `/api/paddle/webhook` (events `subscription.*`). Put the values in `.env.local`. Real prices are for Afsana Akhi to decide; the pricing page shows placeholders.

## Folder structure
```
src/app/            pages: landing, login/signup, dashboard, practice, mock, pricing, tutor, admin
src/app/api/        practice/answer, mock/start, mock/[id]/submit, tutor-request, paddle/webhook, admin/...
src/components/     QuestionView, MockRunner, Calculator, TutorForm, PaddleCheckout, ...
src/lib/            scoring, grading, calc, entitlements, supabase clients, importQuestions
supabase/migrations SQL schema + row-level security
data/               seed-questions.json (original questions)
tests/              logic tests
```

## Rules from the brief
- Only original or properly licensed questions. Never leaked or reconstructed real SAT questions.
- Never claim a question "will appear" on the real test (the importer rejects such text).
- The disclaimer "SAT® is a trademark of College Board, which is not affiliated with this app." is in the site footer.
- Do not publish, buy a domain, or buy a paid service without Afsana Akhi's approval.

## Features
MUST-HAVE (all built): sign-up/login, question bank, solutions, timed adaptive mock, score report, weak-topic report, free limits + paywall, Paddle subscription, Book a Tutor, mobile-friendly UI, admin panel.
SHOULD-HAVE built: AI doubt-solving (needs `ANTHROPIC_API_KEY`, hidden without it), study plan, score-based offers, parent "Ask a parent to pay" link, mistake log + retry, practice streak, funnel analytics, settings page, Privacy and Terms drafts.
SHOULD-HAVE NOT built: email/WhatsApp reminders and weekly reports, leaderboard, group class / course calendar with enrolment, referral rewards, free tutor trial session.

## Before launch (needs Afsana Akhi)
- Fill `[COMPANY NAME]`, `[CONTACT EMAIL]`, `[REFUND POLICY]` in `src/app/privacy` and `src/app/terms`, and have them reviewed.
- Set real prices in Paddle and update the placeholder price labels in `src/lib/constants.ts`.
- Add many more original questions (Admin → Questions). A full mock needs 27 Reading & Writing and 22 Math questions per module.
- Domain, hosting (Vercel), live Paddle, and the Claude API key are paid or account-bound: approval first.

## Known limits
- Scores are an estimate (weighted by difficulty), not College Board's official scaling.
- The demo mock has 4 questions per module. A real mock needs 27 Reading & Writing and 22 Math questions per module (plus easy/hard versions of module 2). Add content through Admin → Questions.
- Module timers run on the server clock; the next module starts its timer as soon as the previous one is submitted (no break screen yet).
- This code was written without network access, so `npm install`, `next build` and the browser pages have NOT been run yet. Expect to fix small errors on the first run. The logic (`npm test`) and the SQL migrations were tested.
