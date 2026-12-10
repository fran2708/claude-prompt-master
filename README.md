# Prompt Master

Rewrites the rough prompt in your prompt box into a clearer, more specific one before you send it.

- Click **✨ Prompt Master** in the row just above the prompt box (or run `/prompt-master`).
- Your draft is replaced with the improved prompt. Review it, edit if needed, then send.
- Don't like it? Click **Undo** (or run `/prompt-master-undo`) to get your original draft back.

It keeps your intent, names, paths and code as written and doesn't invent requirements.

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
