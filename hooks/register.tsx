import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { FALLBACK, OFF, STYLES } from './styles'

const PANE = 'output-style-picker'
const active = atom({ plugin: 'output-style-picker', key: 'active' } as const, 'ste-80', { shape: 'active-1' })
const isOpen = atom({ plugin: 'output-style-picker', key: 'isOpen' } as const, false, { shape: 'open-1' })
const reveal = atom({ plugin: 'output-style-picker', key: 'reveal' } as const, 0, { shape: 'reveal-1' })

const find = (id: string) => STYLES.find(s => s.id === id)

async function savedDefault($: any): Promise<string> {
  const v = (await $.store.get('default')) as string | undefined
  return v && find(v) ? v : FALLBACK
}

// Open animation: reveal one option every 70 ms.
function animate($: any) {
  const step = async () => {
    const n = await read($, reveal)
    if (!(await read($, isOpen)) || n >= STYLES.length) return
    await update($, reveal, x => x + 1)
    $.clock.after(70, () => void step())
  }
  $.clock.after(70, () => void step())
}

async function choose($: any, id: string) {
  await update($, active, () => id)
  await update($, isOpen, () => false)
  await update($, reveal, () => 0)
}


export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'style',
      description: 'Output style: /style (menu), /style <id>, /style off, /style default <id>',
    })
    await update($, active, () => FALLBACK)
    const d = await savedDefault($)
    await update($, active, () => d)
    return next(e)
  })

  on('command.run', { command: 'style' }, async ($, e: any) => {
    const [a, b] = String(e.args ?? '').trim().split(/\s+/).filter(Boolean)
    if (!a) {
      await $.ui.open({ id: PANE, title: 'Output style' })
      return { text: 'Output style menu opened.' }
    }
    if (a === 'off') {
      await choose($, OFF)
      return { text: 'Output style OFF for this session only. The saved default is unchanged.' }
    }
    if (a === 'default') {
      if (!b || !find(b)) return { text: `Usage: /style default <${STYLES.map(s => s.id).join('|')}>` }
      await $.store.set('default', b)
      return { text: `Default for future sessions: ${b}.` }
    }
    if (find(a)) {
      await choose($, a)
      return { text: `Output style for this session: ${a}.` }
    }
    return { text: `Unknown style. Use: ${STYLES.map(s => s.id).join(', ')}, off.` }
  })

  // Add the chosen style as the last section of the system prompt.
  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    const style = find(await read($, active))
    if (!style) return out
    return {
      sections: [
        ...out.sections,
        { id: 'output-style-picker:style', text: `# Output style: ${style.label}\n${style.prompt}`, scope: 'session' as const },
      ],
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const cur = await read($, active)
    const open = await read($, isOpen)
    const shown = await read($, reveal)
    const style = find(cur)
    const def = await savedDefault($)
    const accent = style?.color ?? 'gray'

    const toggle = async () => {
      const next = !(await read($, isOpen))
      await update($, isOpen, () => next)
      await update($, reveal, () => 0)
      if (next) animate($)
    }

    return (
      <Box flexDirection="column" gap={1} padding={1}>
        <Text bold color={accent}>✦ Output style</Text>

        <Button key="toggle" onPress={toggle}>
          <Box key="toggle-box" borderStyle="round" borderColor={accent} paddingX={1} justifyContent="space-between"
            hover={{ borderColor: 'white' }}>
            <Text bold color={accent}>{style ? style.label : 'Off (default Claude)'}</Text>
            <Text dimColor>{open ? ' ▴' : ' ▾'}</Text>
          </Box>
        </Button>

        {open && (
          <Box flexDirection="column">
            {STYLES.slice(0, shown).map(s => (
              <Button key={`pick:${s.id}`} onPress={() => choose($, s.id)}>
                <Box key={`row:${s.id}`} paddingX={1} gap={1} hover={{ backgroundColor: 'gray' }}>
                  <Text color={s.color}>{s.id === cur ? '●' : '○'}</Text>
                  <Box flexDirection="column">
                    <Text bold color={s.color}>{s.label}{s.id === def ? '  ★' : ''}</Text>
                    <Text dimColor>{s.hint}</Text>
                  </Box>
                </Box>
              </Button>
            ))}
            {shown >= STYLES.length && (
              <Button key="pick:off" onPress={() => choose($, OFF)}>
                <Box key="off-row" paddingX={1} gap={1} hover={{ backgroundColor: 'gray' }}>
                  <Text>{cur === OFF ? '●' : '○'}</Text>
                  <Text dimColor>Off for this session</Text>
                </Box>
              </Button>
            )}
          </Box>
        )}

        <Box flexDirection="column">
          {style && (
            <Button key="make-default" onPress={async () => { await $.store.set('default', style.id); await update($, active, x => x) }}>
              <Text color="yellow">★ Set “{style.label}” as default for future sessions</Text>
            </Button>
          )}
          <Text dimColor>Saved default: {find(def)?.label}. “Off” affects this session only.</Text>
        </Box>
      </Box>
    )
  })
}
