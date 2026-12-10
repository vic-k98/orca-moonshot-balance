// No build step: Orca strips the types and compiles the JSX when the panel loads.
import {
  atom,
  Badge,
  Button,
  Heading,
  KeyValue,
  plugin,
  read,
  RelativeTime,
  Row,
  set,
  Stack,
  Text,
  type PanelContext
} from 'orca'
import type { BalanceState } from './protocol'

const state = atom<BalanceState | null>(null)
const yuan = (n: number | null) => (n === null ? '-' : `¥${n.toFixed(2)}`)

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(plugin.on('balance.changed', (s) => set(state, s)))
  void plugin.request('balance.get').then((s) => set(state, s))
}

export default function Panel() {
  const s = read(state)
  return (
    <Stack gap="md">
      <Row justify="between">
        <Heading>Kimi API Balance</Heading>
        <Badge tone={s?.error ? 'danger' : 'accent'}>{yuan(s?.available ?? null)}</Badge>
      </Row>
      {s?.hasKey ? (
        <Stack gap="xs">
          <KeyValue label="Cash" value={yuan(s.cash)} />
          <KeyValue label="Voucher" value={yuan(s.voucher)} />
          {s.updatedAt ? <RelativeTime at={s.updatedAt} /> : null}
          {s.error ? <Text size="xs">{s.error}</Text> : null}
          <Button onPress={() => void plugin.request('balance.refresh')}>Refresh</Button>
        </Stack>
      ) : (
        <Text muted size="xs">
          No API key yet. Set it in Settings → Plugins → Kimi API Balance.
        </Text>
      )}
    </Stack>
  )
}
