import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'output-style-picker',
  component: 'Pane',
  requestId: 'output-style-picker',
  props: { title: 'Output style', isFocused: false, bodyColumns: 50, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

test('the pane shows the default style and opens the dropdown', async ($, on) => {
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
