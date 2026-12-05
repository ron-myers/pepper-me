# Grok Bot

Source: [Skills and routines](https://docs.grok.com/grok-bot/skills-routines-and-automations), read 2026-11-29, re-read 2026-12-05. docs.x.ai now redirects (301) to docs.grok.com. See also [Computer and apps](https://docs.grok.com/grok-bot/computer-and-apps).

## What the page says
- A skill is "a reusable set of instructions for how to do a task." Ask the Bot to save a process as a skill, for example "Save the process we just used as a skill called ...".
- Apps and packaged skills install from **Connect apps** in the sidebar. Teams can publish a private skill from there. A skill needs a description to publish.
- Private skills are one library shared by all your Bots. Enable one for a Bot under **Connect apps**, then **Private skills**.
- Invoke a skill by asking for it by name. Use `@` for Bots, groups, routines and apps.
- Routines run in the cloud while your laptop is closed, on a schedule or on events (Slack, GitHub, Linear, Sentry, PagerDuty, email, webhooks). A new routine waits for its next scheduled time.
- Approval is guidance in the page: "Require approval for sending, purchasing, deleting, publishing, or changing production systems." Deleting a routine asks you to confirm.

- If the Teach-a-task control is missing, "ask the Bot to create the skill from written instructions". This is the basis for the paste-and-save steps on the site page. It is untested with Pepper Me.
- Connect apps lists apps and custom MCP connectors (Remote HTTPS or Command). Teams can publish a private skill from there.

## What the page does not say
- Any `SKILL.md` import, URL import, upload or GitHub import.
- Where skills are stored, or their file format.
- How the Bot asks questions (cards or plain text).
- Memory or file storage for the Bot.
- Whether a third-party packaged skill such as Superpowers can be added, or how a skill reaches the catalog. The issue author says they use Superpowers from Connect apps (#71).
- Anything about "Superpowers" in these pages.
