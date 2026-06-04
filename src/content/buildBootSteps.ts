import { partitionPaneLines } from './partitionPaneLines'
import type { DisplayLine, TerminalConfig } from './types'
import type { TmuxWindowContent } from './tmuxContent'

export type BootStep =
  | { kind: 'host-type-command'; cmd: string; terminal: TerminalConfig }
  | { kind: 'tmux-enter' }
  | { kind: 'split-pane'; windowIndex: number; paneIndex: number }
  | { kind: 'focus-pane'; windowIndex: number; paneIndex: number }
  | { kind: 'type-command'; windowIndex: number; paneIndex: number; cmd: string; terminal: TerminalConfig }
  | { kind: 'print-output'; windowIndex: number; paneIndex: number; lines: DisplayLine[] }
  | { kind: 'mark-window-booted'; windowIndex: number }
  | { kind: 'tmux-command-mode' }
  | { kind: 'type-tmux-command'; cmd: string }
  | { kind: 'register-windows' }
  | { kind: 'home-done' }
  | { kind: 'window-boot-complete'; windowIndex: number }

export const TMUX_SESSION_NAME = 'portfolio'

export const TMUX_LAUNCH_CMD = 'tmux new -s "portfolio" -n "home"'

/** Command typed after Ctrl+b : once home window is ready */
export function buildTmuxAddWindowsCommand(windows: TmuxWindowContent[]): string {
  return windows
    .slice(1)
    .map((w) => `new-window -n "${w.name}"`)
    .join(' \\; ')
}

function paneKey(windowIndex: number, paneIndex: number): string {
  return `${windowIndex}-${paneIndex}`
}

export { paneKey }

function appendPaneSteps(
  steps: BootStep[],
  windowIndex: number,
  pane: { lines: DisplayLine[] },
  paneIndex: number,
  terminal: TerminalConfig,
): void {
  const { command, output } = partitionPaneLines(pane.lines)
  if (!command) return

  const cmd =
    command.segments?.find((s) => s.type === 'command')?.text ??
    command.segments?.map((s) => s.text).join('') ??
    ''

  steps.push({ kind: 'focus-pane', windowIndex, paneIndex })
  steps.push({ kind: 'type-command', windowIndex, paneIndex, cmd, terminal })
  if (output.length > 0) {
    steps.push({
      kind: 'print-output',
      windowIndex,
      paneIndex,
      lines: output,
    })
  }
}

/** Initial launch: host tmux command, home window, then add other windows via command mode */
export function buildInitialBootSteps(
  windows: TmuxWindowContent[],
  terminal: TerminalConfig,
): BootStep[] {
  const home = windows[0]
  if (!home) return [{ kind: 'home-done' }]

  const steps: BootStep[] = [
    { kind: 'host-type-command', cmd: TMUX_LAUNCH_CMD, terminal },
    { kind: 'tmux-enter' },
  ]

  if (home.panes[0]) {
    appendPaneSteps(steps, 0, home.panes[0], 0, terminal)
  }

  if (home.panes.length > 1 && home.panes[1]) {
    steps.push({ kind: 'split-pane', windowIndex: 0, paneIndex: 1 })
    appendPaneSteps(steps, 0, home.panes[1], 1, terminal)
  }

  steps.push({ kind: 'mark-window-booted', windowIndex: 0 })
  if (windows.length > 1) {
    steps.push({ kind: 'tmux-command-mode' })
    steps.push({ kind: 'type-tmux-command', cmd: buildTmuxAddWindowsCommand(windows) })
    steps.push({ kind: 'register-windows' })
  }
  steps.push({ kind: 'home-done' })
  return steps
}

/** Boot a single tmux window when user switches to it */
export function buildWindowBootSteps(
  window: TmuxWindowContent,
  windowIndex: number,
  terminal: TerminalConfig,
): BootStep[] {
  const steps: BootStep[] = []

  for (let pi = 0; pi < window.panes.length; pi++) {
    const pane = window.panes[pi]
    if (pi > 0) {
      steps.push({ kind: 'split-pane', windowIndex, paneIndex: pi })
    }
    appendPaneSteps(steps, windowIndex, pane, pi, terminal)
  }

  steps.push({ kind: 'mark-window-booted', windowIndex })
  steps.push({ kind: 'window-boot-complete', windowIndex })
  return steps
}
