import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Draft, Mode } from '../types'

const busy = atom({ plugin: 'prompt-master', key: 'busy' } as const, null as Mode | null)
const previous = atom({ plugin: 'prompt-master', key: 'previous' } as const, null as Draft)

const COMMON = `
- Write in the user's language and as the user (imperative), addressed to the assistant.
- Keep every name, path, error message and piece of code exactly as written.
- Output ONLY the rewritten prompt text. No preamble, no quotes, no code fences around the whole thing, no commentary.`

const SYSTEMS: Record<Mode, string> = {
  polish: `You are Prompt Master in Polish mode. You tidy a user's rough prompt for an AI assistant without changing what it asks.
Rules:
- Fix spelling, grammar and punctuation, and reword unclear sentences so they read clearly.
- Put the request in a sensible order; a short list is fine where the user listed several things.
- Add NOTHING the user did not say: no new requirements, steps, checks, tests, constraints, examples or assumptions. Do not drop anything either.
- Keep it about as long as the original.${COMMON}`,
  expand: `You are Prompt Master in Expand mode. You turn a user's rough prompt for an AI coding/assistant agent into a thorough, well-structured prompt.
Rules:
- Keep the user's intent and scope; never invent files, technologies or facts about their project.
- Make it clear and specific: state the goal, relevant context, constraints, and what a good result looks like.
- You may add sensible good practices that fit the request (e.g. find the root cause, verify the change, summarize what changed).
- Use short paragraphs or a brief list where it helps; no filler.${COMMON}`,
}

const LABEL: Record<Mode, string> = { polish: '✨ Polish', expand: '🚀 Expand' }

async function rewrite($: EngineInterface, mode: Mode): Promise<string> {
  if ((await read($, busy)) !== null) return 'Prompt Master is already working.'
  const { text } = await $.prompt.read()
  const draft = text.trim()
  if (!draft) {
    $.ui.toast('Type a rough prompt first, then press Polish or Expand.')
    return 'The prompt box is empty.'
  }
  await update($, busy, () => mode)
  $.ui.status(`Prompt Master: ${mode === 'polish' ? 'polishing' : 'expanding'}…`)
  try {
    const r = await $.model.complete({
      model: 'sonnet',
      system: SYSTEMS[mode],
      prompt: `Rewrite this rough prompt:\n\n<rough_prompt>\n${draft}\n</rough_prompt>`,
      maxTokens: 2000,
      timeoutMs: 60000,
    })
    if (!r.isAnswered) {
      $.ui.toast(`Prompt Master couldn't rewrite it (${r.reason}).`)
      return `Rewrite failed: ${r.reason}`
    }
    const filled = await $.prompt.fill({ text: r.text.trim(), mode: 'replace' })
    if (!filled.isFilled) {
      $.ui.toast('Prompt Master: the prompt box is busy, try again.')
      return 'Could not update the prompt box.'
    }
    await update($, previous, () => text)
    $.ui.toast(`Prompt ${mode === 'polish' ? 'polished' : 'expanded'} — review it, then send.`)
    return `Prompt ${mode === 'polish' ? 'polished' : 'expanded'} in the prompt box.`
  } finally {
    await update($, busy, () => null)
    $.ui.status(undefined)
  }
}

async function undo($: EngineInterface): Promise<string> {
  const old = await read($, previous)
  if (old === null) return 'Nothing to undo.'
  await $.prompt.fill({ text: old, mode: 'replace' })
  await update($, previous, () => null)
  return 'Original draft restored.'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite the draft: "polish" tidies it, "expand" (default) makes it thorough',
    })
    await $.command.register({
      name: 'prompt-master-undo',
      description: 'Put back the draft from before the last Prompt Master rewrite',
    })
    // The band can be asked for before an installed mod has loaded, and isn't
    // asked again until something changes: ask for a redraw now, and twice more
    // shortly after, so the buttons show in a fresh session.
    $.ui.invalidate('ui.render')
    $.clock.after(1500, () => $.ui.invalidate('ui.render'))
    $.clock.after(5000, () => $.ui.invalidate('ui.render'))
    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg && arg !== 'polish' && arg !== 'expand') {
      return { text: 'Use /prompt-master polish or /prompt-master expand.' }
    }
    return { text: await rewrite($, arg === 'polish' ? 'polish' : 'expand') }
  })

  on('command.run', { command: 'prompt-master-undo' }, async $ => ({ text: await undo($) }))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.props.isWorking) return next(e)
    const working = await read($, busy)
    const hasUndo = (await read($, previous)) !== null
    const { Box, Button, Text } = $.ui.resolve(e)
    const modes: Mode[] = ['polish', 'expand']
    return (
      <Box flexDirection="row" gap={1}>
        {modes.map(mode => (
          <Button
            key={`pm-${mode}`}
            label={working === mode ? `${LABEL[mode]}ing…` : LABEL[mode]}
            onPress={() => void rewrite($, mode)}
          />
        ))}
        {hasUndo && working === null ? (
          <Button key="pm-undo" label="Undo" onPress={() => void undo($)} />
        ) : (
          <Text dimColor>{working === null ? 'rewrite your draft before sending' : ''}</Text>
        )}
      </Box>
    )
  })
}
