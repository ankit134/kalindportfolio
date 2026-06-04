import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildInitialBootSteps,
  buildWindowBootSteps,
  paneKey,
  type BootStep,
} from '../content/buildBootSteps'
import {
  commandTextLine,
  promptOnlyLine,
  typingCommandSegments,
} from '../content/promptUtils'
import { SHELL_AUTO_TYPE_MS } from '../content/shellPrompt'
import type { DisplayLine, TerminalConfig } from '../content/types'
import type { TmuxWindowContent } from '../content/tmuxContent'

const TYPE_MS = SHELL_AUTO_TYPE_MS
const TYPE_CHARS = 1
const PRINT_LINE_MS = 32
const STEP_PAUSE_MS = 180
const BOOT_PAUSE_MS = 400

export interface PaneBootView {
  lines: DisplayLine[]
  showCursor: boolean
}

export interface HostBootView {
  lines: DisplayLine[]
  showCursor: boolean
}

export interface TmuxCommandView {
  text: string
  showCursor: boolean
}

export interface PortfolioBootState {
  active: boolean
  complete: boolean
  tmuxEntered: boolean
  tmuxCommandMode: boolean
  windowIndex: number
  paneIndex: number
  statusWindows: number[]
  bootedWindows: number[]
  visiblePanes: Record<number, number>
  getHostView: () => HostBootView
  getPaneView: (windowIndex: number, paneIndex: number) => PaneBootView
  getTmuxCommandView: () => TmuxCommandView
  onWindowSelected: (windowIndex: number) => void
}

function usePrefersReducedMotion(): boolean {
  return useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
}

export function usePortfolioBoot(
  windows: TmuxWindowContent[],
  terminal: TerminalConfig,
  active: boolean,
): PortfolioBootState {
  const reducedMotion = usePrefersReducedMotion()
  const initialSteps = useMemo(
    () => buildInitialBootSteps(windows, terminal),
    [windows, terminal],
  )

  const [steps, setSteps] = useState<BootStep[]>(initialSteps)
  const [stepIndex, setStepIndex] = useState(0)
  const [complete, setComplete] = useState(false)
  const [tmuxEntered, setTmuxEntered] = useState(false)
  const [windowIndex, setWindowIndex] = useState(0)
  const [paneIndex, setPaneIndex] = useState(0)
  const [statusWindows, setStatusWindows] = useState<number[]>([])
  const [bootedWindows, setBootedWindows] = useState<number[]>([])
  const [visiblePanes, setVisiblePanes] = useState<Record<number, number>>({ 0: 1 })
  const [tmuxCommandMode, setTmuxCommandMode] = useState(false)
  const [tmuxCommandText, setTmuxCommandText] = useState('')
  const [hostLines, setHostLines] = useState<DisplayLine[]>([])
  const [paneLines, setPaneLines] = useState<Record<string, DisplayLine[]>>({})
  const [typingCharIndex, setTypingCharIndex] = useState(0)
  const [phase, setPhase] = useState<'step' | 'typing' | 'printing'>('step')

  const printLinesRef = useRef<DisplayLine[]>([])
  const printTargetRef = useRef({ wi: 0, pi: 0 })
  const hostCommittedRef = useRef<number | null>(null)
  const tmuxCommandCommittedRef = useRef<number | null>(null)
  const commandCommittedStepRef = useRef<number | null>(null)
  const printSessionRef = useRef(0)

  const currentStep = steps[stepIndex]

  const normalizeOutputLine = (line: DisplayLine): DisplayLine => {
    if (line.kind === 'image' || line.image) {
      return { ...line, kind: 'image', role: 'output' }
    }
    return {
      kind: 'text',
      segments: line.segments ?? [],
      role: 'output',
    }
  }

  const allWindowIndices = useMemo(
    () => windows.map((_, i) => i),
    [windows],
  )

  const finishHome = useCallback(() => {
    setComplete(true)
    setBootedWindows((prev) => (prev.includes(0) ? prev : [...prev, 0]))
    setWindowIndex(0)
    setPaneIndex(0)
    setTmuxCommandMode(false)
    setTmuxCommandText('')
    setStepIndex(steps.length)
    setPhase('step')
  }, [steps.length])

  const finishWindowBoot = useCallback(() => {
    setComplete(true)
    setTmuxCommandMode(false)
    setStepIndex(steps.length)
    setPhase('step')
  }, [steps.length])

  const skipToHome = useCallback(() => {
    const all: Record<string, DisplayLine[]> = {}
    const home = windows[0]
    home?.panes.forEach((p, pi) => {
      all[paneKey(0, pi)] = [...p.lines]
    })
    setPaneLines(all)
    setVisiblePanes({ 0: home?.panes.length ?? 1 })
    setTmuxEntered(true)
    setStatusWindows(allWindowIndices)
    setBootedWindows(allWindowIndices)
    finishHome()
  }, [allWindowIndices, finishHome, windows])

  useEffect(() => {
    if (!active) return
    hostCommittedRef.current = null
    tmuxCommandCommittedRef.current = null
    commandCommittedStepRef.current = null
    printSessionRef.current = 0
    const resetId = window.setTimeout(() => {
      setSteps(initialSteps)
      setStepIndex(0)
      setComplete(false)
      setTmuxEntered(false)
      setWindowIndex(0)
      setPaneIndex(0)
      setStatusWindows([])
      setBootedWindows([])
      setVisiblePanes({ 0: 1 })
      setTmuxCommandMode(false)
      setTmuxCommandText('')
      setHostLines([])
      setPaneLines({})
      setTypingCharIndex(0)
      setPhase('step')
    }, 0)
    return () => window.clearTimeout(resetId)
  }, [active, initialSteps])

  useEffect(() => {
    if (!active || !reducedMotion) return
    const t = window.setTimeout(() => skipToHome(), 0)
    return () => window.clearTimeout(t)
  }, [active, reducedMotion, skipToHome])

  useEffect(() => {
    if (!active || complete || reducedMotion || phase !== 'typing') return

    if (currentStep?.kind === 'host-type-command') {
      const len = currentStep.cmd.length
      const interval = window.setInterval(() => {
        setTypingCharIndex((c) => {
          if (c >= len) return c
          const next = Math.min(c + TYPE_CHARS, len)
          if (next >= len) {
            window.setTimeout(() => {
              if (hostCommittedRef.current === stepIndex) return
              hostCommittedRef.current = stepIndex
              setHostLines([commandTextLine(currentStep.terminal, currentStep.cmd, 'history')])
              setPhase('step')
              setTypingCharIndex(0)
              setStepIndex((i) => i + 1)
            }, 0)
          }
          return next
        })
      }, TYPE_MS)
      return () => window.clearInterval(interval)
    }

    if (currentStep?.kind === 'type-tmux-command') {
      const len = currentStep.cmd.length
      const interval = window.setInterval(() => {
        setTypingCharIndex((c) => {
          if (c >= len) return c
          const next = Math.min(c + TYPE_CHARS, len)
          setTmuxCommandText(currentStep.cmd.slice(0, next))
          if (next >= len) {
            window.setTimeout(() => {
              if (tmuxCommandCommittedRef.current === stepIndex) return
              tmuxCommandCommittedRef.current = stepIndex
              setPhase('step')
              setTypingCharIndex(0)
              setStepIndex((i) => i + 1)
            }, 0)
          }
          return next
        })
      }, TYPE_MS)
      return () => window.clearInterval(interval)
    }

    if (currentStep?.kind === 'type-command') {
      const len = currentStep.cmd.length
      const interval = window.setInterval(() => {
        setTypingCharIndex((c) => {
          if (c >= len) return c
          const next = Math.min(c + TYPE_CHARS, len)
          if (next >= len) {
            window.setTimeout(() => {
              if (commandCommittedStepRef.current === stepIndex) return
              commandCommittedStepRef.current = stepIndex
              const key = paneKey(currentStep.windowIndex, currentStep.paneIndex)
              setPaneLines((prev) => ({
                ...prev,
                [key]: [
                  ...(prev[key] ?? []),
                  commandTextLine(currentStep.terminal, currentStep.cmd, 'history'),
                ],
              }))
              setPhase('step')
              setTypingCharIndex(0)
              setStepIndex((i) => i + 1)
            }, 0)
          }
          return next
        })
      }, TYPE_MS)
      return () => window.clearInterval(interval)
    }
  }, [active, complete, currentStep, phase, reducedMotion, stepIndex, terminal])

  useEffect(() => {
    if (!active || complete || reducedMotion || phase !== 'printing') return

    const session = ++printSessionRef.current
    const lines = printLinesRef.current.map(normalizeOutputLine)
    const { wi, pi } = printTargetRef.current
    const key = paneKey(wi, pi)
    let lineIdx = 0
    let cancelled = false

    const finishPrint = () => {
      if (cancelled || printSessionRef.current !== session) return
      setPhase('step')
      setStepIndex((i) => i + 1)
    }

    const printNext = () => {
      if (cancelled || printSessionRef.current !== session) return
      if (lineIdx >= lines.length) {
        finishPrint()
        return
      }
      const line = lines[lineIdx]
      lineIdx += 1
      setPaneLines((prev) => ({
        ...prev,
        [key]: [...(prev[key] ?? []), line],
      }))
      if (lineIdx < lines.length) {
        window.setTimeout(printNext, PRINT_LINE_MS)
      } else {
        window.setTimeout(finishPrint, PRINT_LINE_MS)
      }
    }

    printNext()
    return () => {
      cancelled = true
    }
  }, [active, complete, phase, reducedMotion])

  useEffect(() => {
    if (!active || complete || reducedMotion || phase !== 'step') return
    if (!currentStep) return

    const advance = () => {
      switch (currentStep.kind) {
        case 'host-type-command':
          setTypingCharIndex(0)
          setPhase('typing')
          break
        case 'tmux-enter':
          setTmuxEntered(true)
          setStatusWindows([0])
          setWindowIndex(0)
          setPaneIndex(0)
          setStepIndex((i) => i + 1)
          break
        case 'mark-window-booted':
          setBootedWindows((prev) =>
            prev.includes(currentStep.windowIndex)
              ? prev
              : [...prev, currentStep.windowIndex],
          )
          setStepIndex((i) => i + 1)
          break
        case 'tmux-command-mode':
          setTmuxCommandMode(true)
          setTmuxCommandText('')
          setStepIndex((i) => i + 1)
          break
        case 'type-tmux-command':
          setTypingCharIndex(0)
          setTmuxCommandText('')
          setPhase('typing')
          break
        case 'register-windows':
          setStatusWindows(allWindowIndices)
          setTmuxCommandMode(false)
          setTmuxCommandText('')
          setWindowIndex(0)
          setPaneIndex(0)
          setStepIndex((i) => i + 1)
          break
        case 'split-pane':
          setVisiblePanes((prev) => ({
            ...prev,
            [currentStep.windowIndex]: currentStep.paneIndex + 1,
          }))
          setWindowIndex(currentStep.windowIndex)
          setPaneIndex(currentStep.paneIndex)
          setStepIndex((i) => i + 1)
          break
        case 'focus-pane':
          setWindowIndex(currentStep.windowIndex)
          setPaneIndex(currentStep.paneIndex)
          setStepIndex((i) => i + 1)
          break
        case 'type-command':
          setWindowIndex(currentStep.windowIndex)
          setPaneIndex(currentStep.paneIndex)
          setTypingCharIndex(0)
          setPhase('typing')
          break
        case 'print-output':
          printLinesRef.current = currentStep.lines
          printTargetRef.current = {
            wi: currentStep.windowIndex,
            pi: currentStep.paneIndex,
          }
          setWindowIndex(currentStep.windowIndex)
          setPaneIndex(currentStep.paneIndex)
          setPhase('printing')
          break
        case 'window-boot-complete':
          finishWindowBoot()
          break
        case 'home-done':
          finishHome()
          break
        default:
          setStepIndex((i) => i + 1)
      }
    }

    const delay =
      currentStep.kind === 'host-type-command'
        ? 0
        : currentStep.kind === 'tmux-enter'
          ? BOOT_PAUSE_MS
          : currentStep.kind === 'tmux-command-mode'
            ? BOOT_PAUSE_MS
            : currentStep.kind === 'type-tmux-command'
              ? 0
              : currentStep.kind === 'split-pane'
                ? STEP_PAUSE_MS * 2
                : STEP_PAUSE_MS

    const t = window.setTimeout(advance, delay)
    return () => window.clearTimeout(t)
  }, [
    active,
    allWindowIndices,
    complete,
    currentStep,
    finishHome,
    finishWindowBoot,
    phase,
    reducedMotion,
    stepIndex,
  ])

  const onWindowSelected = useCallback(
    (wi: number) => {
      if (!windows[wi] || bootedWindows.includes(wi)) return
      const windowSteps = buildWindowBootSteps(windows[wi], wi, terminal)
      setSteps(windowSteps)
      setStepIndex(0)
      setComplete(false)
      setWindowIndex(wi)
      setPaneIndex(0)
      setPhase('step')
      commandCommittedStepRef.current = null
      setVisiblePanes((prev) => ({ ...prev, [wi]: prev[wi] ?? 1 }))
    },
    [bootedWindows, terminal, windows],
  )

  const getHostView = useCallback((): HostBootView => {
    if (currentStep?.kind === 'host-type-command') {
      if (phase === 'typing') {
        return {
          lines: [
            {
              kind: 'text',
              segments: typingCommandSegments(
                currentStep.terminal,
                currentStep.cmd,
                typingCharIndex,
              ),
              role: 'prompt',
            },
          ],
          showCursor: typingCharIndex < currentStep.cmd.length,
        }
      }
      return {
        lines: [promptOnlyLine(currentStep.terminal)],
        showCursor: true,
      }
    }
    const showHostCursor =
      hostLines.length === 0 &&
      currentStep?.kind !== 'tmux-enter' &&
      !tmuxEntered
    return { lines: hostLines, showCursor: showHostCursor }
  }, [currentStep, hostLines, phase, typingCharIndex, tmuxEntered])

  const getTmuxCommandView = useCallback((): TmuxCommandView => {
    if (
      phase === 'typing' &&
      currentStep?.kind === 'type-tmux-command'
    ) {
      return {
        text: tmuxCommandText,
        showCursor: typingCharIndex < currentStep.cmd.length,
      }
    }
    if (tmuxCommandMode) {
      return { text: tmuxCommandText, showCursor: false }
    }
    return { text: '', showCursor: false }
  }, [currentStep, phase, tmuxCommandMode, tmuxCommandText, typingCharIndex])

  const getPaneView = useCallback(
    (wi: number, pi: number): PaneBootView => {
      const key = paneKey(wi, pi)
      const base = paneLines[key] ?? []
      const onThisPane =
        currentStep?.kind === 'type-command' &&
        currentStep.windowIndex === wi &&
        currentStep.paneIndex === pi

      if (onThisPane) {
        if (phase === 'typing') {
          return {
            lines: [
              ...base,
              {
                kind: 'text',
                segments: typingCommandSegments(
                  currentStep.terminal,
                  currentStep.cmd,
                  typingCharIndex,
                ),
                role: 'prompt',
              },
            ],
            showCursor: typingCharIndex < currentStep.cmd.length,
          }
        }
        return {
          lines: [...base, promptOnlyLine(currentStep.terminal)],
          showCursor: true,
        }
      }

      return { lines: base, showCursor: false }
    },
    [currentStep, paneLines, phase, typingCharIndex],
  )

  return {
    active: active && !complete,
    complete,
    tmuxEntered,
    tmuxCommandMode,
    windowIndex,
    paneIndex,
    statusWindows,
    bootedWindows,
    visiblePanes,
    getHostView,
    getPaneView,
    getTmuxCommandView,
    onWindowSelected,
  }
}
