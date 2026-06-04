import { useCallback, useEffect, useMemo, useRef } from 'react'
import { portfolio } from '../content/portfolio'
import { TMUX_WINDOWS } from '../content/tmuxContent'
import { useDesktop } from '../context/useDesktop'
import { usePortfolioBoot } from '../hooks/usePortfolioBoot'
import { useTmux } from '../hooks/useTmux'
import { useTmuxKeyboard } from '../hooks/useTmuxKeyboard'
import { BlinkingCursor } from './BlinkingCursor'
import { ShellPromptLine } from './ShellPromptLine'
import { TerminalChrome } from './TerminalChrome'
import { TerminalLine } from './TerminalLine'
import { TmuxPane } from './TmuxPane'
import { TmuxStatusBar } from './TmuxStatusBar'

export function TmuxTerminal() {
  const {
    terminalState,
    closeTerminal,
    minimizeTerminal,
    toggleMaximize,
    bootComplete,
    setBootComplete,
  } = useDesktop()

  const scrollRef = useRef<HTMLElement>(null)
  const focusElRef = useRef<HTMLElement | null>(null)
  const bindFocusRef = useCallback((node: HTMLDivElement | HTMLButtonElement | null) => {
    focusElRef.current = node
  }, [])
  const didResetAfterBootRef = useRef(false)
  const terminal = portfolio.terminal
  const tmux = useTmux(TMUX_WINDOWS)
  const portfolioBootActive = terminalState !== 'closed'
  const boot = usePortfolioBoot(TMUX_WINDOWS, terminal, portfolioBootActive)

  const isBooting = boot.active
  const tmuxSessionReady = boot.tmuxEntered && terminalState !== 'minimized'
  const canNavigate = tmuxSessionReady && boot.complete

  const displayWindowIndex = isBooting ? boot.windowIndex : tmux.windowIndex
  const displayPaneIndex = isBooting ? boot.paneIndex : tmux.paneIndex
  const displayWindow = TMUX_WINDOWS[displayWindowIndex]

  useEffect(() => {
    if (boot.complete && !bootComplete) {
      setBootComplete(true)
    }
  }, [boot.complete, bootComplete, setBootComplete])

  useEffect(() => {
    if (!canNavigate || isBooting || didResetAfterBootRef.current) return
    didResetAfterBootRef.current = true
    tmux.selectWindow(0)
    tmux.selectPane(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- reset once after home boot
  }, [canNavigate, isBooting, tmux.selectWindow, tmux.selectPane])

  useEffect(() => {
    if (!canNavigate) return
    focusElRef.current?.focus({ preventScroll: true })
  }, [canNavigate])

  const scrollSession = useCallback(() => {
    requestAnimationFrame(() => {
      const root = scrollRef.current
      if (!root) return

      if (!boot.tmuxEntered) {
        root.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      const activePane = root.querySelector<HTMLElement>(
        '.tmux-pane--active .tmux-pane__body',
      )
      if (activePane) {
        activePane.scrollTop = activePane.scrollHeight
      }
    })
  }, [boot.tmuxEntered])

  useEffect(() => {
    scrollSession()
  }, [
    boot.windowIndex,
    boot.paneIndex,
    boot.complete,
    boot.tmuxEntered,
    scrollSession,
    tmux.windowIndex,
    tmux.paneIndex,
  ])

  const minimized = terminalState === 'minimized'

  const visiblePaneCount = isBooting
    ? (boot.visiblePanes[displayWindowIndex] ?? 1)
    : displayWindow.panes.length

  const visiblePaneEntries = useMemo(
    () =>
      displayWindow.panes
        .map((pane, i) => ({ pane, i }))
        .filter(({ i }) => i < visiblePaneCount),
    [displayWindow.panes, visiblePaneCount],
  )

  const layoutClass = useMemo(() => {
    const layoutKind =
      visiblePaneCount <= 1 ? 'single' : displayWindow.layout
    return `tmux-layout tmux-layout--${layoutKind} tmux-layout--panes-${visiblePaneCount} tmux-layout--window-${displayWindow.id}`
  }, [visiblePaneCount, displayWindow.id, displayWindow.layout])

  const goWindow = useCallback(
    (index: number) => {
      if (index < 0 || index >= TMUX_WINDOWS.length) return
      if (!boot.statusWindows.includes(index)) return
      if (isBooting || boot.tmuxCommandMode) return
      if (!boot.bootedWindows.includes(index)) {
        boot.onWindowSelected(index)
      }
      tmux.selectWindow(index)
    },
    [boot, isBooting, tmux],
  )

  const handlePrefixKey = useCallback(
    (key: string) => {
      tmux.clearPrefix()
      if (!canNavigate) return

      if (key >= '0' && key <= '9') {
        goWindow(Number.parseInt(key, 10))
        return
      }

      const windowCount = TMUX_WINDOWS.length
      if (key.toLowerCase() === 'n' && windowCount > 0) {
        goWindow((tmux.windowIndex + 1) % windowCount)
        return
      }
      if (key.toLowerCase() === 'p' && windowCount > 0) {
        goWindow((tmux.windowIndex - 1 + windowCount) % windowCount)
        return
      }

      tmux.handlePrefixKey(key)
    },
    [canNavigate, goWindow, tmux],
  )

  useTmuxKeyboard({
    enabled: tmuxSessionReady && canNavigate,
    prefixActive: tmux.prefixActive && canNavigate,
    onCtrlB: tmux.onCtrlB,
    onPrefixKey: handlePrefixKey,
  })

  if (terminalState === 'closed' || minimized) return null

  const hostView = boot.getHostView()
  const tmuxCommandView = boot.getTmuxCommandView()
  const showHostSession =
    !boot.tmuxEntered || hostView.lines.length > 0 || hostView.showCursor
  const hostSessionClass = [
    'terminal-host-session',
    boot.tmuxEntered && 'terminal-host-session--pinned',
  ]
    .filter(Boolean)
    .join(' ')
  const bodyClass = [
    'terminal-body',
    boot.tmuxEntered && 'terminal-body--tmux',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={bindFocusRef}
      tabIndex={-1}
      className={`terminal-window ${isBooting ? 'terminal-window--booting' : ''}`}
    >
      <TerminalChrome
        terminal={terminal}
        onClose={closeTerminal}
        onMinimize={minimizeTerminal}
        onMaximize={toggleMaximize}
        maximized={terminalState === 'maximized'}
      />
      <main ref={scrollRef} className={bodyClass} aria-label="tmux portfolio session">
        {showHostSession && (
          <div className={hostSessionClass}>
            {hostView.lines.map((line, index) => (
              <TerminalLine
                key={`host-${index}`}
                line={line}
                showCursor={hostView.showCursor && index === hostView.lines.length - 1}
              />
            ))}
            {hostView.showCursor && hostView.lines.length === 0 && (
              <div className="terminal-line terminal-line--prompt">
                <ShellPromptLine variant="inline" showCursor />
              </div>
            )}
          </div>
        )}

        {boot.tmuxEntered && (
          <div className="tmux-session">
            <div className={layoutClass}>
              {visiblePaneEntries.map(({ pane, i }) => {
                const view = isBooting
                  ? boot.getPaneView(displayWindowIndex, i)
                  : {
                      lines: tmux.getPaneLines(displayWindowIndex, i, pane.lines),
                      showCursor: false,
                    }

                return (
                  <TmuxPane
                    key={pane.id}
                    pane={pane}
                    active={i === displayPaneIndex}
                    onSelect={() => {
                      if (canNavigate) tmux.selectPane(i)
                    }}
                    visibleLines={view.lines}
                    showCursor={
                      isBooting && i === displayPaneIndex && view.showCursor
                    }
                  />
                )
              })}
            </div>
            {boot.tmuxCommandMode && (
              <div className="tmux-command-prompt" aria-label="tmux command prompt">
                <span className="tmux-command-prompt__prefix">:</span>
                <span className="tmux-command-prompt__text">{tmuxCommandView.text}</span>
                {tmuxCommandView.showCursor && <BlinkingCursor />}
              </div>
            )}
            <TmuxStatusBar
              windows={tmux.windows}
              statusWindows={boot.statusWindows}
              windowIndex={displayWindowIndex}
              paneIndex={displayPaneIndex}
              paneCount={visiblePaneEntries.length}
              prefixActive={tmux.prefixActive && canNavigate}
              commandMode={boot.tmuxCommandMode}
              bootedWindows={boot.bootedWindows}
              onSelectWindow={(i) => {
                if (!boot.tmuxEntered || boot.tmuxCommandMode || isBooting) return
                goWindow(i)
              }}
            />
          </div>
        )}
      </main>
    </div>
  )
}
