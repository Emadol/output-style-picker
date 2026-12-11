import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { FALLBACK, OFF, STYLES } from './styles'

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
      description: 'Stile di risposta: /style (menu), /style <id>, /style off, /style default <id>',
    })
    await update($, active, () => FALLBACK)
    const d = await savedDefault($)
    await update($, active, () => d)
    return next(e)
  })

  on('command.run', { command: 'style' }, async ($, e: any) => {
    const [a, b] = String(e.args ?? '').trim().split(/\s+/).filter(Boolean)
    if (!a) {
      await update($, isOpen, x => !x)
      await update($, reveal, () => 0)
      if (await read($, isOpen)) animate($)
      return { text: 'Menù dello stile aperto/chiuso (banda sopra il prompt).' }
    }
    if (a === 'off') {
      await choose($, OFF)
      return { text: 'Stile disattivato solo per questa sessione. Il predefinito salvato non cambia.' }
    }
    if (a === 'default') {
      if (!b || !find(b)) return { text: `Uso: /style default <${STYLES.map(s => s.id).join('|')}>` }
      await $.store.set('default', b)
      return { text: `Predefinito per le prossime sessioni: ${b}.` }
    }
    if (find(a)) {
      await choose($, a)
      return { text: `Stile per questa sessione: ${a}.` }
    }
    return { text: `Stile sconosciuto. Usa: ${STYLES.map(s => s.id).join(', ')}, off.` }
  })

  // Add the chosen style as the last section of the system prompt.
  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    const style = find(await read($, active))
    if (!style) return out
    return {
      sections: [
        ...out.sections,
        { id: 'output-style-picker:style', text: `# Stile di risposta: ${style.label}\n${style.prompt}`, scope: 'session' as const },
      ],
    }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const cur = await read($, active)
    const open = await read($, isOpen)
    const shown = await read($, reveal)
    const style = find(cur)
    const def = await savedDefault($)
    const accent = style?.color ?? 'gray'

    const toggle = async () => {
      const willOpen = !(await read($, isOpen))
      await update($, isOpen, () => willOpen)
      await update($, reveal, () => 0)
      if (willOpen) animate($)
    }

    return (
      <Box flexDirection="column">
        {open && (
          <Box flexDirection="column" borderStyle="round" borderColor={accent} paddingX={1}>
            {STYLES.slice(0, shown).map(s => (
              <Button key={`pick:${s.id}`} onPress={() => choose($, s.id)}>
                <Box key={`row:${s.id}`} gap={1} hover={{ backgroundColor: 'gray' }}>
                  <Text color={s.color}>{s.id === cur ? '●' : '○'}</Text>
                  <Text bold color={s.color}>{s.label}{s.id === def ? ' ★' : ''}</Text>
                  <Text dimColor>{s.hint}</Text>
                </Box>
              </Button>
            ))}
            {shown >= STYLES.length && (
              <Button key="pick:off" onPress={() => choose($, OFF)}>
                <Box key="off-row" gap={1} hover={{ backgroundColor: 'gray' }}>
                  <Text>{cur === OFF ? '●' : '○'}</Text>
                  <Text dimColor>Disattiva solo per questa sessione</Text>
                </Box>
              </Button>
            )}
          </Box>
        )}

        <Box gap={2}>
          <Button key="toggle" onPress={toggle}>
            <Box key="toggle-box" gap={1} hover={{ backgroundColor: 'gray' }}>
              <Text color={accent}>✦</Text>
              <Text bold color={accent}>{style ? style.label : 'Stile disattivato'}</Text>
              <Text dimColor>{open ? '▴' : '▾'}</Text>
            </Box>
          </Button>
          {style && style.id !== def && (
            <Button key="make-default" onPress={async () => { await $.store.set('default', style.id); await update($, isOpen, x => x) }}>
              <Text color="yellow">★ imposta come predefinito</Text>
            </Button>
          )}
          {style && style.id === def && <Text dimColor>★ predefinito</Text>}
          {!style && <Text dimColor>disattivato solo in questa sessione</Text>}
        </Box>
      </Box>
    )
  })
}
