// The panel <-> worker contract, declared once: src/panel.tsx and src/worker.ts both read it.
export {}

export type BalanceState = {
  /** Whether an API key is stored. The key itself never leaves the worker. */
  hasKey: boolean
  available: number | null
  cash: number | null
  voucher: number | null
  /** ms epoch of the last successful read; null before the first one. */
  updatedAt: number | null
  error: string | null
}

declare module 'orca' {
  interface PluginRequests {
    'balance.get': { output: BalanceState }
    /** Stores the key (encrypted, in the OS key store) and reads the balance once. */
    'key.save': { input: { key: string }; output: BalanceState }
    'key.clear': { output: BalanceState }
    'balance.refresh': { output: BalanceState }
  }
  interface PluginPanelEvents {
    'balance.changed': BalanceState
  }
}
