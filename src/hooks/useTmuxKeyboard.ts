import { useCallback, useEffect, useRef } from 'react'

interface UseTmuxKeyboardOptions {
  enabled: boolean
  prefixActive: boolean
  onCtrlB: () => void
  onPrefixKey: (key: string) => void
}

export function useTmuxKeyboard({
  enabled,
  prefixActive,
  onCtrlB,
  onPrefixKey,
}: UseTmuxKeyboardOptions): void {
  const prefixActiveRef = useRef(prefixActive)
  const prefixLatchRef = useRef(false)

  useEffect(() => {
    prefixActiveRef.current = prefixActive
    if (!prefixActive) {
      prefixLatchRef.current = false
    }
  }, [prefixActive])

  const handleCtrlB = useCallback(() => {
    prefixLatchRef.current = true
    onCtrlB()
  }, [onCtrlB])

  const handlePrefixKey = useCallback(
    (key: string) => {
      prefixLatchRef.current = false
      onPrefixKey(key)
    },
    [onPrefixKey],
  )

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyB' && e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault()
        handleCtrlB()
        return
      }

      if (!prefixLatchRef.current && !prefixActiveRef.current) return

      const key = e.key
      if (key.length === 1 || key.startsWith('Arrow')) {
        e.preventDefault()
        handlePrefixKey(key)
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [enabled, handleCtrlB, handlePrefixKey])
}
