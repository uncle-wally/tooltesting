import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// SSR-safe "has the client hydrated yet" flag — avoids localStorage-derived
// content mismatching between the server render and the first client render.
export function useHasMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
