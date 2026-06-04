import { useCallback, useEffect, useState } from 'react'
import { paneKey } from '../content/buildBootSteps'
import { TMUX_WINDOWS, type TmuxWindowContent } from '../content/tmuxContent'
import type { DisplayLine } from '../content/types'

const PREFIX_TIMEOUT_MS = 2000

export function useTmux(windows: TmuxWindowContent[] = TMUX_WINDOWS) {
  const [windowIndex, setWindowIndex] = useState(0)
  const [paneIndex, setPaneIndex] = useState(0)
  const [prefixActive, setPrefixActive] = useState(false)
  const [sessionLines, setSessionLines] = useState<Record<string, DisplayLine[]>>({})

  const currentWindow = windows[windowIndex]
  const paneCount = currentWindow.panes.length

  const selectWindow = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(index, windows.length - 1))
      setWindowIndex(i)
      setPaneIndex(0)
    },
    [windows.length],
  )

  const selectPane = useCallback(
    (index: number) => {
      setPaneIndex(Math.max(0, Math.min(index, paneCount - 1)))
    },
    [paneCount],
  )

  const nextWindow = useCallback(() => {
    selectWindow((windowIndex + 1) % windows.length)
  }, [windowIndex, selectWindow, windows.length])

  const prevWindow = useCallback(() => {
    selectWindow((windowIndex - 1 + windows.length) % windows.length)
  }, [windowIndex, selectWindow, windows.length])

  const nextPane = useCallback(() => {
    selectPane((paneIndex + 1) % paneCount)
  }, [paneIndex, paneCount, selectPane])

  const prevPane = useCallback(() => {
    selectPane((paneIndex - 1 + paneCount) % paneCount)
  }, [paneIndex, paneCount, selectPane])

  useEffect(() => {
    if (!prefixActive) return
    const t = window.setTimeout(() => setPrefixActive(false), PREFIX_TIMEOUT_MS)
    return () => window.clearTimeout(t)
  }, [prefixActive])

  const handlePrefixKey = useCallback(
    (key: string) => {
      setPrefixActive(false)
      if (key >= '0' && key <= '9') {
        const idx = Number.parseInt(key, 10)
        if (idx < windows.length) selectWindow(idx)
        return true
      }
      switch (key.toLowerCase()) {
        case 'n':
          nextWindow()
          return true
        case 'p':
          prevWindow()
          return true
        case 'o':
          nextPane()
          return true
        case 'ArrowLeft':
        case 'h':
          prevPane()
          return true
        case 'ArrowRight':
        case 'l':
          nextPane()
          return true
        case 'ArrowUp':
        case 'k':
          prevPane()
          return true
        case 'ArrowDown':
        case 'j':
          nextPane()
          return true
        default:
          return false
      }
    },
    [nextPane, nextWindow, prevPane, prevWindow, selectWindow, windows.length],
  )

  const onCtrlB = useCallback(() => setPrefixActive(true), [])

  const clearPrefix = useCallback(() => setPrefixActive(false), [])

  const getPaneLines = useCallback(
    (wi: number, pi: number, base: DisplayLine[]) => {
      const key = paneKey(wi, pi)
      return sessionLines[key] ?? base
    },
    [sessionLines],
  )

  const appendPaneLines = useCallback(
    (wi: number, pi: number, base: DisplayLine[], lines: DisplayLine[]) => {
      if (lines.length === 0) return
      const key = paneKey(wi, pi)
      setSessionLines((prev) => ({
        ...prev,
        [key]: [...(prev[key] ?? base), ...lines],
      }))
    },
    [],
  )

  const clearPaneSession = useCallback((wi: number, pi: number) => {
    const key = paneKey(wi, pi)
    setSessionLines((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  return {
    windows,
    windowIndex,
    paneIndex,
    prefixActive,
    currentWindow,
    selectWindow,
    selectPane,
    nextWindow,
    prevWindow,
    nextPane,
    prevPane,
    handlePrefixKey,
    onCtrlB,
    clearPrefix,
    getPaneLines,
    appendPaneLines,
    clearPaneSession,
  }
}
