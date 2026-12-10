export type Draft = string | null
export type Mode = 'polish' | 'expand'

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { busy: Mode | null; previous: Draft }
  }
}
