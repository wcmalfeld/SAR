# Search & Rescue Debrief Consensus App — Project Plan

## Project Summary
A web application that lets each volunteer on a Search and Rescue (SAR) mission submit
their own account of what happened, using a structured questionnaire based on standard
SAR debrief topics. Once all volunteers for a mission have submitted, an AI model
automatically compares the entries, identifies points of agreement (and discrepancies),
and generates a single consolidated mission debrief.

## Key Decisions (from requirements chat)
- **Platform:** Web app (accessible from any browser/device on the local network or hosted later)
- **Data storage:** Simple local storage to start (SQLite is a good fit — file-based, no server setup, easy to migrate later to Postgres/cloud if needed)
- **Consensus trigger:** Automatic — as soon as all expected volunteers for a mission submit their entry, the AI generates the consolidated debrief

## Suggested Tech Stack (adjust as you like)
- **Backend:** Node.js + Express (or Python + FastAPI — pick whichever you're more comfortable maintaining)
- **Database:** SQLite (via `better-sqlite3` or `Prisma`/`SQLAlchemy`)
- **Frontend:** React (or plain HTML/JS if you want to keep it minimal for MVP)
- **AI integration:** Claude API (Anthropic) for the consensus-generation step
- **Hosting (later):** can start fully local; move to a small VPS or cloud host once tested

---

## Phase 0: Requirements & Data Design
- [ ] Define what counts as a "mission" record (name/ID, date, location, subject description, team roster)
- [ ] Define the roster/volunteer identification method (name entry, login, or unique link per volunteer — simplest for MVP: name + mission code)
- [ ] Decide how the app knows "all volunteers have submitted" (fixed roster count set by mission lead vs. a manual "close submissions" button as a fallback)
- [ ] Draft the debrief questionnaire — standard SAR debrief topics to include, e.g.:
  - Search assignment/area covered
  - Search method used (grid, hasty, sweep, K9, etc.)
  - Team composition and roles
  - Start/end time and duration
  - Weather and terrain conditions
  - Equipment used and any equipment issues
  - Communications (radio contact, dead zones, coordination issues)
  - Hazards encountered
  - Clues or evidence found (location, description, who found it)
  - Subject located? Condition and location if found
  - Actions taken upon discovery (first aid, extraction, notification)
  - Interagency/team coordination notes
  - Lessons learned / recommendations for future searches
- [ ] Decide question format per topic (structured multiple-choice/scale where possible + free-text notes field) — structured data is much easier for the AI to compare across volunteers

## Phase 1: Project Setup
- [ ] Scaffold backend project (Express/FastAPI) and frontend project (React or plain JS)
- [ ] Set up SQLite database and connection
- [ ] Set up local dev environment (npm scripts / run instructions)
- [ ] Set up `.env` handling for the Claude API key (never commit it)

## Phase 2: Data Model & Database
- [ ] `missions` table (id, name, date, location, subject_description, expected_volunteer_count, status)
- [ ] `volunteers` table or simple `mission_submissions` table (id, mission_id, volunteer_name, submitted_at)
- [ ] `debrief_entries` table (id, submission_id, question_key, answer_value) — or a single JSON blob column per submission if you want to move faster
- [ ] `consensus_debriefs` table (id, mission_id, generated_at, content, source_submission_ids)

## Phase 3: Volunteer Submission Flow
- [ ] Build "start/join mission" screen (enter mission code or select from active missions)
- [ ] Build the structured debrief questionnaire form
- [ ] Save submission to database on form completion
- [ ] Show confirmation + status ("3 of 5 volunteers have submitted")

## Phase 4: Consensus Trigger Logic
- [ ] After each submission, check if submitted count == expected_volunteer_count for that mission
- [ ] If met, mark mission as "ready for consensus" and kick off the AI generation step (background job or immediate call)
- [ ] Handle edge cases: a volunteer never submits (need a manual override/close button for the mission lead as a fallback), late submissions after consensus already generated

## Phase 5: AI Consensus Generation
- [ ] Design the prompt: feed all volunteers' structured answers (grouped by question) into Claude
- [ ] Ask the model to identify agreement, note discrepancies explicitly (don't silently drop conflicting info — flag it for the mission lead), and write a single cohesive debrief narrative
- [ ] Store the generated debrief in `consensus_debriefs`
- [ ] Build a review screen where a mission lead can read the AI-generated debrief, see flagged discrepancies, and edit/approve it before it's final

## Phase 6: Viewing & Export
- [ ] Mission list/dashboard (status: collecting, ready, complete)
- [ ] View individual volunteer submissions (for reference/audit)
- [ ] View/download the final consensus debrief (PDF or plain text export)

## Phase 7: Polish & Hardening
- [ ] Basic input validation on the questionnaire
- [ ] Simple authentication if this will be used by more than a trusted small team (even a shared passcode per mission is a reasonable MVP)
- [ ] Error handling for the AI call (timeouts, API errors, retry logic)
- [ ] Basic styling pass for usability in the field (mobile-friendly, since volunteers may fill this out on phones)

## Phase 8: Testing & Deployment
- [ ] Test with a sample mission and mock multi-volunteer submissions
- [ ] Verify consensus quality on realistic sample data (varying levels of agreement/conflict)
- [ ] Decide on deployment target once local version works (self-hosted server, small cloud VM, etc.)

---

## Notes for working with Claude Code
- Start Claude Code in an empty project folder and paste in Phase 0–1 first — get the data model and questionnaire nailed down before writing UI code, since the AI consensus quality depends heavily on how well-structured the questionnaire answers are.
- Tackle one phase per session/commit where possible, so you can test and review incrementally rather than generating the whole app at once.
- Keep the questionnaire schema in one place (e.g., a single config/JSON file listing questions, types, and options) so both the form UI and the AI prompt can reference the same source of truth.