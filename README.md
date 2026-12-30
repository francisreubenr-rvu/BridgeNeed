<p align="center">
  <img src="docs/images/banner.webp" alt="Bridge Needs. Find the need. Show the work. Six measures of an example region add up to a need score of 0.68, rated high." width="100%">
</p>

# Bridge Needs

Bridge Needs helps charities and local government see which regions need help most, and lets anyone follow the work done there. It was built for the GDG Solution Challenge.

A charity reports six measures for a region. The app turns them into one score. An official approves it, charities join the tasks that follow, and an independent auditor checks the result.

> [!WARNING]
> This is an early prototype and it doesn't run end to end yet. [What works today](#what-works-today) lists what's missing.

## How it works

```mermaid
flowchart LR
  A["A charity reports<br/>six measures"] --> B["The app scores<br/>the need"]
  B --> C["An official<br/>approves it"]
  C --> D["Charities join<br/>the task"]
  D --> E["An auditor checks<br/>the work"]
  E --> F["Anyone can see it"]
```

## The score

It's a weighted sum, so anyone can check it by hand. There's no trained model behind it.

| Measure | Weight |
|---|---|
| Poverty | 28% |
| Gap in health access | 23% |
| Gap in literacy | 18% |
| Gap in jobs | 14% |
| Gap in housing | 9% |
| Gap in water and sanitation | 8% |

| Score | Rating |
|---|---|
| 0.8 and up | Critical |
| 0.6 to 0.8 | High |
| 0.4 to 0.6 | Medium |
| 0.2 to 0.4 | Low |
| Below 0.2 | No need |

An official can change the rating, with a reason.

## What works today

| Part | State |
|---|---|
| Scoring | Works, in [TypeScript](lib/scoring.ts) and as a [small Python service](ml-service/main.py) |
| Website | Builds, and every page loads. The log-in and sign-up forms still use styles that were never written, so some of their text is hard to read |
| Database | Both files load cleanly in PostgreSQL 16, with a log of every change to tasks, needs, scores and checks |
| Sign-up and dashboards | Blocked. The access rules let nobody create an organisation, and the admin rule on `users` calls itself |
| Task board | The page asks for a list of tasks that the API doesn't offer yet |
| Public dashboard | Shows sample numbers, not real ones |
| Older submission form API | Still written for tables that no longer exist |

Fix the access rules in `004_bridge_needs_rls.sql` first, because everything after sign-up depends on them. Then write the missing form styles (`input-field` and `btn-primary`) in `app/globals.css`.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer, Python 3.9 or newer, and a free [Supabase](https://supabase.com) project. The map also needs a [Mapbox](https://mapbox.com) token.

1. Get the code:

   ```bash
   git clone https://github.com/francisreubenr-rvu/BridgeNeed.git
   cd BridgeNeed
   npm install --legacy-peer-deps   # two packages ask for different versions of React
   cp .env.local.example .env.local
   ```

2. Put your Supabase and Mapbox details in `.env.local`.
3. In Supabase's SQL editor, run the two files in `database/migrations`, `003` and then `004`. The first one drops older tables with the same names, so use an empty project.
4. Start the scoring service:

   ```bash
   cd ml-service
   pip install -r requirements.txt
   python main.py        # http://localhost:8000
   ```

5. In a second terminal, start the app:

   ```bash
   npm run dev           # http://localhost:3000
   ```

## Files

```text
app/           pages and API routes
lib/           scoring, checks on input and database access
database/      the tables and access rules
ml-service/    the scoring service
types/         shared types
docs/          deployment notes and the original sprint plan
```

Built with Next.js, TypeScript, Tailwind CSS, Supabase, FastAPI and Mapbox.
