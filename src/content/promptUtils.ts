import { shellPromptPath } from './shellPrompt'
import type { DisplayLine, Segment, TerminalConfig } from './types'

export type PromptRole = 'current' | 'history'

export function buildPromptSegments(
  terminal: TerminalConfig,
  options?: { root?: boolean },
): Segment[] {
  const path = shellPromptPath(terminal)
  if (options?.root) {
    return [
      { type: 'prompt', text: path },
      { type: 'root', text: '#' },
    ]
  }
  return [
    { type: 'prompt', text: path },
    { type: 'dollar', text: '$' },
  ]
}

export function commandTextLine(
  terminal: TerminalConfig,
  cmd: string,
  role: PromptRole = 'current',
): DisplayLine {
  const segments: Segment[] = [
    ...buildPromptSegments(terminal),
    { type: 'command', text: cmd },
  ]
  return { kind: 'text', segments, role: role === 'history' ? 'prompt-history' : 'prompt' }
}

export function promptOnlyLine(terminal: TerminalConfig): DisplayLine {
  return {
    kind: 'text',
    segments: buildPromptSegments(terminal),
    role: 'prompt',
  }
}

export function typingCommandSegments(
  terminal: TerminalConfig,
  cmd: string,
  visibleChars: number,
): Segment[] {
  return [
    ...buildPromptSegments(terminal),
    { type: 'command', text: cmd.slice(0, visibleChars) },
  ]
}

export function commandLine(
  terminal: TerminalConfig,
  cmd: string,
  args: string[] = [],
  role: PromptRole = 'current',
): DisplayLine {
  const segments: Segment[] = [
    ...buildPromptSegments(terminal),
    { type: 'command', text: [cmd, ...args].join(' ') },
  ]
  return { kind: 'text', segments, role: role === 'history' ? 'prompt-history' : 'prompt' }
}

export function outputLines(
  segmentsList: Segment[][],
): DisplayLine[] {
  return segmentsList.map((segments) => ({
    kind: 'text' as const,
    segments,
    role: 'output' as const,
  }))
}

export function outputText(lines: string[]): DisplayLine[] {
  return lines.map((text) => ({
    kind: 'text' as const,
    segments: [{ type: 'plain' as const, text }],
    role: 'output' as const,
  }))
}
