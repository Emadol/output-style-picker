export type StyleId = string

declare module 'claude-code' {
  interface PluginState {
    'output-style-picker': {
      /** Style id active in this session: a style id, or "off". */
      active: Shaped<string>
      /** Dropdown open? */
      isOpen: Shaped<boolean>
      /** How many options the open animation has revealed so far. */
      reveal: Shaped<number>
    }
  }
}
