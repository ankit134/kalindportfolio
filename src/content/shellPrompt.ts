import type { Segment, TerminalConfig } from './types'

/** Shared desktop + terminal shell prompt path (ends with /; spaces added in ShellPromptLine) */
export const SHELL_PROMPT_PATH = 'kalind@kalindkoirala.com.np:/home/kalind/'

export const SHELL_TERMINAL: TerminalConfig = {
  user: 'kalind',
  host: 'kalindkoirala.com.np',
  cwd: '/home/kalind',
}

export function shellPromptPath(terminal: TerminalConfig = SHELL_TERMINAL): string {
  const cwd = terminal.cwd.endsWith('/') ? terminal.cwd : `${terminal.cwd}/`
  return `${terminal.user}@${terminal.host}:${cwd}`
}

export const SHELL_AUTO_TYPE_MS = 48
export const SHELL_CURSOR_WAIT_MS = 2000
export const SHELL_AUTO_EXECUTE_MS = 1000

export function normalizeShellPromptPath(text?: string): string {
  if (!text) return SHELL_PROMPT_PATH
  let path = text.trim()
  if (path.endsWith('$')) path = path.slice(0, -1).trim()
  return path.endsWith('/') ? path : `${path}/`
}

export function parseShellPromptFromSegments(segments: Segment[]): {
  promptPath: string
  command: string
} {
  const promptSeg = segments.find((s) => s.type === 'prompt')?.text ?? SHELL_PROMPT_PATH
  const command = segments.find((s) => s.type === 'command')?.text ?? ''
  let promptPath = promptSeg.trim()
  if (promptPath.endsWith('$')) promptPath = promptPath.slice(0, -1).trim()
  if (!promptPath.endsWith('/')) promptPath = `${promptPath}/`
  return { promptPath, command }
}
