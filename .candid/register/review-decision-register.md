# Decision Register

Tracks questions raised during Candid code reviews and their resolutions.

Last updated: 2026-12-26T00:00:00Z

## Open Questions

| # | File/Component | Question | Asked By | Asked At | Status |
|---|----------------|----------|----------|----------|--------|
| 2 | hooks/hooks.json | Cursor and Factory plugins may auto-discover hooks/hooks.json with their own schema. Does the Claude Code mod's `{ "modules": [...] }` file break or confuse those installs? | Reviewer | 2026-12-26 | open |

## Resolved Questions

| # | File/Component | Question | Asked By | Asked At | Resolution | Resolved By | Status | Resolved At |
|---|----------------|----------|----------|----------|------------|-------------|--------|-------------|
| 1 | skills/pepper-me-chat/SKILL.md | If the user never answers the kickoff questions, should the skill start the task without approval? | Reviewer | 2026-11-30 | No. Write the brief with assumptions marked "assumed", say it is waiting, never start unapproved. | Author | answered | 2026-11-30 |
