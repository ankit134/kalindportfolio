import { useEffect, type RefObject } from 'react'

const INTERACTIVE_SELECTOR =
  'a[href], button, .terminal-chrome__btn, .tmux-status__win, .monitor-proc__row--clickable, .monitor-desktop__shell, input, textarea'

export function useShellFocusTrap(
  enabled: boolean,
  inputRef: RefObject<HTMLInputElement | null>,
): void {
  useEffect(() => {
    if (!enabled) return

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (target.closest(INTERACTIVE_SELECTOR)) return

      requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true })
      })
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [enabled, inputRef])
}
