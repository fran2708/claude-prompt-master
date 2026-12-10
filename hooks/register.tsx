import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Draft } from '../types'


const isBusy = atom({ plugin: 'prompt-master', key: 'isBusy' } as const, false)
const previous = atom({ plugin: 'prompt-master', key: 'previous' } as const, null as Draft)

const SYSTEM = `You are Prompt Master. You rewrite a user's rough prompt for an AI coding/assistant agent into a better prompt.
Rules:
- Keep the user's intent, scope, facts, names, paths and code exactly; never invent requirements, files or details.
- Make it clear and specific: state the goal, relevant context, constraints, and what a good result looks like.
- Use short paragraphs or a brief bullet list only when it helps; keep it concise, no filler.
- Write in the user's language and as the user (first person / imperative), addressed to the assistant.
- Output ONLY the rewritten prompt text. No preamble, no quotes, no code fences around the whole thing, no commentary.`

async function rewrite($: EngineInterface): Promise<string> {
  if (await read($, isBusy)) return 'Prompt Master is already working.'
  const { text } = await $.prompt.read()
  const draft = text.trim()
  if (!draft) {
    $.ui.toast('Type a rough prompt first, then press Prompt Master.')
    return 'The prompt box is empty.'
  }
  await update($, isBusy, () => true)
  $.ui.status('Prompt Master: rewriting…')
  try {
    const r = await $.model.complete({
      model: 'sonnet',
      system: SYSTEM,
      prompt: `Rewrite this rough prompt:\n\n<rough_prompt>\n${draft}\n</rough_prompt>`,
      maxTokens: 2000,
      timeoutMs: 60000,
    })
    if (!r.isAnswered) {
      $.ui.toast(`Prompt Master couldn't rewrite it (${r.reason}).`)
      return `Rewrite failed: ${r.reason}`
    }
    const better = r.text.trim()
    const filled = await $.prompt.fill({ text: better, mode: 'replace' })
    if (!filled.isFilled) {
      $.ui.toast('Prompt Master: the prompt box is busy, try again.')
      return 'Could not update the prompt box.'
    }
    await update($, previous, () => text)
    $.ui.toast('Prompt rewritten — review it, then send.')
    return 'Prompt rewritten in the prompt box.'
  } finally {
    await update($, isBusy, () => false)
    $.ui.status(undefined)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite the draft in the prompt box into a better prompt',
    })
    await $.command.register({
      name: 'prompt-master-undo',
      description: 'Put back the draft from before the last Prompt Master rewrite',
    })
    // The band can be asked for before an installed mod has loaded, and isn't
    // asked again until something changes: ask for a redraw now, and twice more
    // shortly after, so the button shows in a fresh session.
    $.ui.invalidate('ui.render')
    $.clock.after(1500, () => $.ui.invalidate('ui.render'))
    $.clock.after(5000, () => $.ui.invalidate('ui.render'))
    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async $ => ({ text: await rewrite($) }))

  on('command.run', { command: 'prompt-master-undo' }, async $ => {
    const old = await read($, previous)
    if (old === null) return { text: 'Nothing to undo.' }
    await $.prompt.fill({ text: old, mode: 'replace' })
    await update($, previous, () => null)
    return { text: 'Original draft restored.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.props.isWorking) return next(e)
    const busy = await read($, isBusy)
    const hasUndo = (await read($, previous)) !== null
    const { Box, Button, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" gap={1}>
        <Button
          key="pm"
          label={busy ? '✨ Rewriting…' : '✨ Prompt Master'}
          onPress={() => void rewrite($)}
        />
        {hasUndo && !busy ? (
          <Button
            key="pm-undo"
            label="Undo"
            onPress={async () => {
              const old = await read($, previous)
              if (old !== null) await $.prompt.fill({ text: old, mode: 'replace' })
              await update($, previous, () => null)
            }}
          />
        ) : (
          <Text dimColor>{busy ? '' : 'rewrite your draft before sending'}</Text>
        )}
      </Box>
    )
  })
}
