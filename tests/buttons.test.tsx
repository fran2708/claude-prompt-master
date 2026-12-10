import { expect, test } from 'claude-code/testing'

const BAND = { plugin: 'prompt-master', component: 'AbovePrompt' } as const
const PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 10,
  bodyColumns: 80,
}

for (const surface of ['terminal', 'desktop'] as const) {
  test(`${surface}: Polish rewrites the draft with the polish instructions, Undo puts it back`, async ($, on) => {
    let draft = 'fix teh login'
    const systems: string[] = []
    on('prompt.read', () => ({ value: { text: draft, cursor: draft.length } }))
    on('prompt.fill', (_, e) => {
      draft = e.text
      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('ui.status', () => ({ value: undefined }))
    on('ui.toast', () => ({ value: undefined }))
    on('model.complete', (_, e) => {
      systems.push(String(e.system))
      return {
        value: {
          isAnswered: true,
          text: 'Fix the login.',
          usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
        },
      }
    })

    const ui = await $.ui.mount({ ...BAND, surface, props: PROPS } as never)
    expect(await ui.find({ key: 'pm-polish' })).toBeDefined()
    expect(await ui.find({ key: 'pm-expand' })).toBeDefined()

    await ui.press({ key: 'pm-polish' })
    expect(draft).toBe('Fix the login.')
    expect(systems[0]).toContain('Polish mode')

    await ui.press({ key: 'pm-undo' })
    expect(draft).toBe('fix teh login')
    await ui.unmount()
  })
}
