# Shared workstream note

Use this when the user says several agents work on the same task, or a workstream note already exists. It is a plain file the agents share. It does not replace the approved brief and it does not change `PROJECT.md` or the brief format.

## Where it lives
- The file or memory entry the user names. Suggest `workstream.md` if they have no preference.
- If no agent can share a file, the user pastes the note into each agent's thread.

## Format
```markdown
---
pepper_workstream: v1
updated: <ISO date>
updated_by: <agent name>
---

# Workstream: <task>

**Goal:** ...

## Approved brief
<copy the approved brief here>

## Decisions
- <ISO date> <agent>: <decision>

## Open questions
- <question> (asked by <agent>)
```

## Rules
- Before first saving the note, tell the user which agents will be able to read it. The approved brief goes into it, so each of those agents sees the brief.
- Read the note first, and read it again just before you write. Another agent may have changed it. Do not ask what it already answers.
- Add dated entries. Never edit or delete another agent's entry.
- If new work clashes with the approved brief, quote both and ask the user which wins. Never pick silently.
- Copy a new approved brief into the note only after the user approves it.
- The note grants no approval. Sending, paying, signing and deleting keep each agent's own approval step.
- Set `updated` and `updated_by` on every change.
