// No build step: Orca strips the types and compiles the JSX when the panel loads.
import {
  atom,
  Badge,
  Button,
  Heading,
  Input,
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
const draft = atom('draft', '')
const yuan = (n: number | null) => (n === null ? '-' : `¥${n.toFixed(2)}`)

async function save(): Promise<void> {
  const key = read(draft).trim()
  if (!key) return
  set(state, await plugin.request('key.save', { key }))
  set(draft, '')
}

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(plugin.on('balance.changed', (s) => set(state, s)))
  void plugin.request('balance.get').then((s) => set(state, s))
}

export default function Panel() {
  const s = read(state)
  return (
    <Stack gap="md">
      <Row justify="between">
        <Heading>Moonshot Balance</Heading>
        <Badge tone={s?.error ? 'danger' : 'accent'}>{yuan(s?.available ?? null)}</Badge>
      </Row>
      {s?.hasKey ? (
        <Stack gap="xs">
          <KeyValue label="Cash" value={yuan(s.cash)} />
          <KeyValue label="Voucher" value={yuan(s.voucher)} />
          {s.updatedAt ? <RelativeTime at={s.updatedAt} /> : null}
          {s.error ? <Text size="xs">{s.error}</Text> : null}
          <Row gap="xs">
            <Button onPress={() => void plugin.request('balance.refresh')}>Refresh</Button>
            <Button variant="ghost" onPress={() => void plugin.request('key.clear')}>
              Remove key
            </Button>
          </Row>
        </Stack>
      ) : (
        <Stack gap="xs">
          <Input
            label="Moonshot API key"
            type="password"
            placeholder="sk-..."
            value={read(draft)}
            onChange={(v) => set(draft, v)}
            onSubmit={() => void save()}
          />
          <Button onPress={() => void save()}>Save key</Button>
          <Text muted size="xs">
            Stored encrypted in the OS key store on this machine; never written to the repo.
          </Text>
        </Stack>
      )}
    </Stack>
  )
}
