import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'output-style-picker',
  component: 'AbovePrompt',
  requestId: 'output-style-picker',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 80, scroll: { offset: 0, bodyRows: 11 }, view: {} },
} as const

test('the band shows the default style and opens the dropdown', async ($, on) => {
  on('command.register', () => ({ value: { command: 'style' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /ASD-STE100 · 80%/ })).toBeTruthy()
    await ui.press({ plugin: 'output-style-picker', key: 'toggle' })
    await ui.unmount()
  }
})
