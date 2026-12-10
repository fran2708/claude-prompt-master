# Prompt Master

Rewrites the rough prompt in your prompt box into a better one before you send it. Two buttons sit in the row just above the prompt box:

- **✨ Polish**: fixes spelling, grammar and wording and puts it in a clear order. Adds nothing you didn't say.
- **🚀 Expand**: turns it into a thorough, structured prompt, adding sensible good practices (find the root cause, verify the change, summarize what changed).
- **Undo**: puts your original draft back after either one.

Your draft is replaced with the rewrite; review it, edit if needed, then send. Names, paths and code are kept as written.

Typed commands do the same: `/prompt-master polish`, `/prompt-master expand` (or just `/prompt-master`), and `/prompt-master-undo`.

In the desktop app the buttons appear once the session has started, after your first message.

## Install

In a Claude Code terminal session, add this repository as a marketplace, then install the mod from it:

```
/plugin marketplace add fran2708/claude-prompt-master
```

```
/plugin install prompt-master@claude-prompt-master
```

It installs for your user, so it loads in every new session on that computer. From a shell:

```bash
claude plugin marketplace add fran2708/claude-prompt-master
```

```bash
claude plugin install prompt-master@claude-prompt-master
```

On Claude Code 2.1.275 or later, one line does both: `/plugin install prompt-master --marketplace fran2708/claude-prompt-master`.

To get a newer version: `/plugin marketplace update claude-prompt-master`, then `/reload-plugins`.

This repository is private, so the computer you install from needs GitHub access to it.
