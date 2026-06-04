import { useEffect, type RefObject } from 'react'

export function useTerminalClickOutside(
  enabled: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onMinimize: () => void,
): void {
  useEffect(() => {
    if (!enabled) return

    const onPointerDown = (event: PointerEvent) => {
      const root = containerRef.current
      const target = event.target
      if (!root || !(target instanceof Node)) return
      if (root.contains(target)) return
      onMinimize()
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [enabled, containerRef, onMinimize])
}
