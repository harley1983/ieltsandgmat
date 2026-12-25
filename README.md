# Exam practice: GMAT and IELTS Academic

Daily practice for both exams. Answers are saved in the browser on the device you use.

## On the web and iPhone

Import the repository into Vercel and deploy; no settings or keys are needed. On iPhone, open the site in Safari,
tap Share, then **Add to Home Screen**. Practice is saved on each device separately.

## Run locally

Needs Node 22 or later.

```bash
npm install
npm run dev          # http://localhost:3000
```

Optional, to load the question bank into SQLite:

```bash
cp .env.example .env
npm run db:setup
npm run db:seed -- my-questions.csv   # add your own licensed questions
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Writing feedback without an API key

Finish an essay, tap **Get Claude feedback**, paste into the private page at the link in `.env.example`,
then paste the result back. The page's source is `claude-page/feedback.html`; it uses the signed-in
viewer's own Claude plan.

## Importing questions

In the app: Settings, then Import. Every question needs `source` and `license`.

CSV header:

```
id,exam,section,topic,type,difficulty,passage,prompt,optionA,optionB,optionC,optionD,optionE,answer,explanation,source,license
```

JSON has the shape of `content/gmat.json`: `{ "passages": {...}, "questions": [...] }`.
The schema is `src/lib/schema.ts`.

## Layout

```
content/          sample questions (original, written for this app)
prisma/           database schema and seed script
src/app/          screens
src/components/   shared interface parts
src/lib/          schema, importer, scoring, daily plan, on-device storage
src/i18n/         English and Vietnamese text
tests/            scoring, plan, importer and storage tests
claude-page/      Writing feedback page
```

## Not in yet

Step 2: full-length sections, the three-answer edit limit, Speaking, spaced repetition, iPhone
installation, offline use and phone to laptop sync. Step 3: mock tests and analytics.

All scores shown are estimates, not official scores.
