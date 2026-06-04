import type { DisplayLine } from './types'

function isPromptLine(line: DisplayLine): boolean {
  return line.role === 'prompt' || line.role === 'prompt-history'
}

export function partitionPaneLines(lines: DisplayLine[]): {
  command: DisplayLine | undefined
  output: DisplayLine[]
} {
  const command = lines.find(isPromptLine)
  const output = lines.filter(
    (line) => !isPromptLine(line) && (line.role === 'output' || line.kind === 'image'),
  )
  return { command, output }
}
