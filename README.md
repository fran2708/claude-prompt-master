# Prompt Master

Rewrites the rough prompt in your prompt box into a clearer, more specific one before you send it.

- Click **✨ Prompt Master** in the row just above the prompt box (or run `/prompt-master`).
- Your draft is replaced with the improved prompt. Review it, edit if needed, then send.
- Don't like it? Click **Undo** (or run `/prompt-master-undo`) to get your original draft back.

It keeps your intent, names, paths and code as written and doesn't invent requirements.

## Install

At the prompt of a Claude Code terminal session (replace `<owner>` with the GitHub account that holds this repository):

```
/plugin install prompt-master --marketplace <owner>/claude-prompt-master
```

Answer `y` to add the marketplace, then pick a scope. From a shell:

```bash
claude plugin install prompt-master --marketplace <owner>/claude-prompt-master
```

This repository is private, so you need GitHub access to it set up on the computer you install from.
