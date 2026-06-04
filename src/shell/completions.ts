import { TMUX_LAUNCH_CMD } from '../content/buildBootSteps'
import { portfolio } from '../content/portfolio'

const BASE_COMMANDS = [
  'help',
  'clear',
  'whoami',
  'feh --auto-zoom profile.jpeg',
  'cat about.txt',
  'cat experience.log',
  'ls -la skills/',
  'ls projects/',
  'echo $CONTACT',
  ...portfolio.profile.projects.map((p) => `cat projects/${p.slug}.md`),
]

export const DESKTOP_ALLOWED_COMMANDS = ['./portfolio.sh', '/portfolio.sh'] as const

const DESKTOP_COMMANDS: string[] = [...DESKTOP_ALLOWED_COMMANDS]

export function isDesktopCommandAllowed(cmd: string): boolean {
  const trimmed = cmd.trim()
  return DESKTOP_ALLOWED_COMMANDS.some((allowed) => allowed === trimmed)
}

export function isShellCommandValid(cmd: string): boolean {
  const trimmed = cmd.trim()
  if (!trimmed) return false
  if (isDesktopCommandAllowed(trimmed)) return true
  if (trimmed === TMUX_LAUNCH_CMD) return true
  if (trimmed.startsWith('new-window -n "')) return true
  return BASE_COMMANDS.includes(trimmed)
}

export function getCompletionMatches(input: string, mode: 'terminal' | 'desktop'): string[] {
  const partial = input.trim()
  const pool = mode === 'desktop' ? DESKTOP_COMMANDS : BASE_COMMANDS
  if (!partial) return pool
  return pool.filter((c) => c.startsWith(partial))
}

export function applyTabCompletion(
  input: string,
  mode: 'terminal' | 'desktop',
  cycle: number,
): { value: string; nextCycle: number; matches: string[] } {
  const matches = getCompletionMatches(input, mode)
  if (matches.length === 0) {
    return { value: input, nextCycle: 0, matches: [] }
  }
  const pick = matches[cycle % matches.length]
  return { value: pick, nextCycle: cycle + 1, matches }
}
