import { useSyncExternalStore } from "react"

const MOBILE_BREAKPOINT = 768
const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(fn: () => void) {
  const mql = window.matchMedia(query)
  mql.addEventListener("change", fn)
  return () => mql.removeEventListener("change", fn)
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
