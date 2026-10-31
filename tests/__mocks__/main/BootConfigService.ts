import { vi } from 'vitest'

import { DefaultBootConfig } from '@shared/data/bootConfig/bootConfigSchemas'
import type { BootConfigKey } from '@shared/data/bootConfig/bootConfigTypes'

// Keep policy tests in memory, without importing filesystem-backed boot services.
const values = { ...DefaultBootConfig }
type Listener = (payload: { key: BootConfigKey; value: unknown; previousValue: unknown }) => void
const listeners = new Map<BootConfigKey, Set<Listener>>()

export const mockBootConfigService = {
  get: vi.fn(<K extends BootConfigKey>(key: K): (typeof values)[K] => values[key]),
  set: vi.fn(<K extends BootConfigKey>(key: K, value: (typeof values)[K]) => {
    const previousValue = values[key]
    values[key] = value
    for (const listener of listeners.get(key) ?? []) listener({ key, value, previousValue })
  }),
  onChange: vi.fn((key: BootConfigKey, listener: Listener) => {
    const subscribers = listeners.get(key) ?? new Set<Listener>()
    subscribers.add(listener)
    listeners.set(key, subscribers)
    return () => subscribers.delete(listener)
  })
}
