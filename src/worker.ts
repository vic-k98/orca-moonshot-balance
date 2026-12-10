// Polls Moonshot's balance endpoint and mirrors it into a status bar item. The worker stays
// alive while the plugin is enabled (it owns a status bar item), so a timer is enough.
import type { OrcaWorkerApi } from 'orca/worker'
import type { BalanceState } from './protocol'

const KEY = 'api-key'
const URL = 'https://api.moonshot.cn/v1/users/me/balance'
const POLL_MS = 5 * 60 * 1000

export type Balance = { available: number; cash: number | null; voucher: number | null }

/** Pure so worker.test.ts can cover it: Moonshot answers { data: { available_balance, ... } }. */
export function parseBalance(body: unknown): Balance {
  const data = (body as { data?: Record<string, unknown> } | null)?.data
  const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const available = num(data?.available_balance)
  if (available === null) throw new Error('Balance response had no available_balance')
  return { available, cash: num(data?.cash_balance), voucher: num(data?.voucher_balance) }
}

export function formatYuan(n: number): string {
  return `¥${n.toFixed(2)}`
}

async function fetchBalance(key: string): Promise<Balance> {
  const res = await fetch(URL, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15_000)
  })
  if (res.status === 401) throw new Error('API key rejected (HTTP 401)')
  if (!res.ok) throw new Error(`Balance request failed (HTTP ${res.status})`)
  return parseBalance(await res.json())
}

export default function activate(orca: OrcaWorkerApi): void {
  let state: BalanceState = {
    hasKey: false,
    available: null,
    cash: null,
    voucher: null,
    updatedAt: null,
    error: null
  }

  const publish = async (next: BalanceState): Promise<BalanceState> => {
    state = next
    orca.panels.post('balance.changed', state)
    const text = state.available !== null ? formatYuan(state.available) : 'Moonshot'
    const tooltip = !state.hasKey
      ? 'Moonshot: set an API key in the Moonshot Balance panel'
      : state.error
        ? `Moonshot: ${state.error}`
        : `Moonshot balance — cash ${formatYuan(state.cash ?? 0)}, voucher ${formatYuan(state.voucher ?? 0)}`
    await orca.host.call('statusBar.update', {
      id: 'balance',
      text,
      tooltip,
      tone: !state.hasKey || state.error ? 'warning' : 'neutral'
    })
    return state
  }

  const refresh = async (): Promise<BalanceState> => {
    const key = await orca.secrets.get(KEY)
    if (!key) return publish({ ...state, hasKey: false, error: null })
    try {
      const b = await fetchBalance(key)
      return publish({ hasKey: true, ...b, updatedAt: Date.now(), error: null })
    } catch (e) {
      // Keep the last good number visible; only the tooltip and tone report the failure.
      return publish({ ...state, hasKey: true, error: e instanceof Error ? e.message : String(e) })
    }
  }

  orca.panels.handle('balance.get', async () => state)
  orca.panels.handle('balance.refresh', refresh)
  orca.panels.handle('key.save', async ({ key }) => {
    await orca.secrets.set(KEY, key.trim())
    return refresh()
  })
  orca.panels.handle('key.clear', async () => {
    await orca.secrets.delete(KEY)
    return publish({ hasKey: false, available: null, cash: null, voucher: null, updatedAt: null, error: null })
  })

  void refresh()
  setInterval(() => void refresh(), POLL_MS)
}
