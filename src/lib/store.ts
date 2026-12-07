"use client"
// A Tiny Browser Store: Seeded From data/demo, Saved To localStorage, Exportable As JSON From Settings
import { useCallback, useSyncExternalStore } from "react"

const PREFIX = "smh-v1:"
const listeners = new Set<() => void>()
const cache = new Map<string, { raw: string | null; value: unknown }>()

function read<T>(key: string, seed: T): T {
  let raw: string | null = null
  try { raw = localStorage.getItem(PREFIX + key) } catch {}
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as T
  let value: T = seed
  if (raw) try { value = JSON.parse(raw) } catch {}
  cache.set(key, { raw, value })
  return value
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

export function useStored<T>(key: string, seed: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, seed), () => seed)
  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, seed)
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next
      try { localStorage.setItem(PREFIX + key, JSON.stringify(v)) } catch { cache.set(key, { raw: null, value: v }) }
      listeners.forEach((fn) => fn())
    },
    [key, seed]
  )
  return [value, update] as const
}

export function exportAll() {
  const out: Record<string, unknown> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k) ?? "null")
    }
  } catch {}
  return out
}

export function importAll(data: Record<string, unknown>) {
  try { for (const [k, v] of Object.entries(data)) localStorage.setItem(PREFIX + k, JSON.stringify(v)) } catch {}
}

export function resetAll() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX)) localStorage.removeItem(k)
  } catch {}
}
