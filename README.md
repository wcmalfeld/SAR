# SAR Debrief

A web app for Search and Rescue (SAR) missions where each volunteer submits their own
account of what happened through a structured questionnaire. Once every expected
volunteer has submitted, the mission is marked ready for an AI-generated consensus
debrief that reconciles agreement and flags discrepancies for a mission lead to review.

This repo currently implements **Phases 0–3** of the project plan: data model, shared
questionnaire schema, mission creation, and the volunteer submission flow with
automatic status tracking. AI consensus generation (Phase 5) is not wired up yet — see
[Roadmap](#roadmap).

## Tech stack

- **Backend:** Node.js + Express
- **Database:** SQLite via [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) (file-based, no server to run)
- **Frontend:** Plain HTML/CSS/JS served statically by Express — no build step, no framework
- **AI integration (planned):** Claude API (Anthropic), for the Phase 5 consensus-generation step

## Requirements

- Node.js **18+** (repo is pinned to **Node 20** via `.nvmrc`)
- No external services or accounts needed to run Phases 0–3

If you use [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm use
```

## Getting started

```bash
npm install
npm run dev      # starts the server with --watch (auto-restarts on file changes)
# or: npm start  # plain start, no watch
```

Then open **http://localhost:3000**.

The SQLite database file is created automatically on first run at `data/sar.db` (the
`data/` directory is gitignored aside from a placeholder).

### Environment variables

Copy `.env.example` to `.env` and fill in values as needed:

```bash
cp .env.example .env
```

| Variable            | Required now? | Purpose                                              |
|----------------------|:---:|-------------------------------------------------------|
| `PORT`               | No  | Server port, defaults to `3000`                       |
| `ANTHROPIC_API_KEY`  | No  | Reserved for Phase 5 (AI consensus generation) — unused so far |

`.env` is gitignored. Never commit real API keys.

## Using the app

1. **Create a mission** from the dashboard (`/`) — name, date, location, subject
   description, and the expected number of volunteers submitting a debrief.
2. Creating a mission generates a short **mission code** (e.g. `4YVHLB`) and opens the
   mission status page (`/mission.html?code=...`), which shows submission progress and
   a link to the debrief form.
3. **Each volunteer** opens `/submit.html?code=...`, enters their name, and fills out
   the structured debrief questionnaire.
4. Once submissions reach the expected volunteer count, the mission automatically
   flips from `collecting` to `ready_for_consensus`. A mission lead can also force this
   early via the "Close submissions now" button on the mission status page (useful if a
   volunteer never submits).
5. A volunteer can only submit once per mission (enforced by a unique constraint on
   mission + volunteer name).

## Project structure

```
shared/
  questionnaire.js       # Single source of truth for the debrief questionnaire schema.
                          # Both the submission form and the API read from this file, so
                          # the question set never drifts. This will also be what the
                          # Phase 5 AI prompt is built from.

server/
  index.js               # Express app entrypoint, mounts routes, serves public/
  db.js                  # SQLite connection + schema (CREATE TABLE ... IF NOT EXISTS)
  missionCode.js          # Short, unambiguous mission code generator
  validateAnswers.js      # Validates submitted answers against the questionnaire schema
  routes/
    missions.js           # Create/list/fetch missions, manual "close" override
    submissions.js        # Submit a debrief, list who's submitted (no answer content)
    questionnaire.js       # Serves the schema for the frontend to render the form from

public/
  index.html              # Dashboard: create a mission, list missions + status
  mission.html             # Mission status: progress, submitted volunteers, close button
  submit.html              # Debrief form, rendered dynamically from the schema
  css/style.css
  js/api.js                # Small fetch wrapper for all API calls

data/
  sar.db                   # SQLite database file (created on first run, gitignored)
```

## Data model

**`missions`**
| column | notes |
|---|---|
| `id` | primary key |
| `mission_code` | short unique code volunteers use to find the mission |
| `name`, `date`, `location`, `subject_description` | |
| `expected_volunteer_count` | roster size used to trigger consensus |
| `status` | `collecting` → `ready_for_consensus` → `complete` |
| `created_at` | |

**`submissions`**
| column | notes |
|---|---|
| `id` | primary key |
| `mission_id` | FK → `missions`, cascades on delete |
| `volunteer_name` | unique per mission |
| `answers_json` | volunteer's answers as a JSON blob, keyed by question `key` from `shared/questionnaire.js` |
| `submitted_at` | |

**`consensus_debriefs`** (table exists now, unused until Phase 5)
| column | notes |
|---|---|
| `id` | primary key |
| `mission_id` | FK → `missions` |
| `generated_at` | |
| `content` | AI-generated consolidated debrief text |
| `source_submission_ids` | which submissions it was generated from |

## API reference

All endpoints return JSON. Errors return `{ "error": "...", "details": [...] }` with a
4xx/5xx status.

| Method | Path | Description |
|---|---|---|
| GET | `/api/questionnaire` | Returns the questionnaire schema |
| GET | `/api/missions` | List all missions with submission counts |
| POST | `/api/missions` | Create a mission — body: `{ name, date, location?, subject_description?, expected_volunteer_count }` |
| GET | `/api/missions/:code` | Fetch one mission by its code |
| POST | `/api/missions/:code/close` | Manually mark a mission `ready_for_consensus` regardless of submission count |
| GET | `/api/missions/:code/submissions` | List volunteer names + timestamps for a mission (no answer content — that's for the future audit/review screen) |
| POST | `/api/missions/:code/submissions` | Submit a volunteer's debrief — body: `{ volunteer_name, answers }`. Rejected with 409 if the mission is no longer `collecting`, or if that volunteer already submitted. |

## Roadmap

Remaining phases from the project plan, not yet implemented:

- **Phase 5 — AI consensus generation:** send all submitted answers for a mission,
  grouped by question, to the Claude API; generate a consolidated narrative that flags
  discrepancies rather than silently dropping them; store it in `consensus_debriefs`;
  build a mission-lead review/edit/approve screen.
- **Phase 6 — Viewing & export:** view individual volunteer submissions in full (audit
  view), download/export the final consensus debrief (PDF or plain text).
- **Phase 7 — Polish & hardening:** stronger input validation, authentication (even a
  shared per-mission passcode), error handling/retries around the AI call, a mobile
  styling pass.
- **Phase 8 — Testing & deployment:** test with realistic multi-volunteer sample data
  at varying levels of agreement/conflict, then pick a deployment target.

See `sar.md` for the full original project plan this build follows.
