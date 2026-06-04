import { profile } from './portfolio'
import { commandLine, outputLines, outputText } from './promptUtils'
import { SHELL_TERMINAL } from './shellPrompt'
import type { DisplayLine, Segment, TerminalConfig, TerminalImage } from './types'

export interface TmuxPaneContent {
  id: string
  title: string
  lines: DisplayLine[]
}

export interface TmuxWindowContent {
  id: string
  name: string
  panes: TmuxPaneContent[]
  layout: 'single' | 'split-h' | 'split-v' | 'grid'
}

function whoamiOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'whoami'),
    ...outputLines([
      [{ type: 'comment', text: '── portfolio · home ──' }],
      [{ type: 'accent', text: profile.name }],
      [{ type: 'success', text: profile.title }],
      [{ type: 'dim', text: profile.tagline }],
      [{ type: 'plain', text: '' }],
      [
        { type: 'label', text: 'location ' },
        { type: 'path', text: profile.location },
      ],
      [
        { type: 'label', text: 'education ' },
        { type: 'path', text: profile.education },
      ],
      [
        { type: 'label', text: 'status ' },
        { type: 'success', text: profile.status },
      ],
      [{ type: 'plain', text: '' }],
      ...profile.stats.map(
        (s): Segment[] => [
          { type: 'number', text: s.value },
          { type: 'plain', text: `  ${s.label}` },
        ],
      ),
    ]),
  ]
}

function fehOutput(terminal: TerminalConfig, image: TerminalImage): DisplayLine[] {
  return [
    commandLine(terminal, 'feh', ['--auto-zoom', 'profile.jpeg']),
    { kind: 'image', image, role: 'output' },
    ...outputText([image.caption ?? '']),
  ]
}

function aboutOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'cat', ['about.txt']),
    ...outputText(profile.bio),
  ]
}

function skillsOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'ls', ['-la', 'skills/']),
    ...outputText(profile.skills.map((s) => `${s.padEnd(16, '.')}ts`)),
  ]
}

function experienceOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'cat', ['experience.log']),
    ...outputLines(
      profile.experience.flatMap((job) => [
        [
          { type: 'keyword', text: `[${job.period}]` },
          { type: 'plain', text: ' ' },
          { type: 'accent', text: job.role },
          { type: 'plain', text: ' @ ' },
          { type: 'path', text: job.company },
        ],
        ...job.highlights.map(
          (h): Segment[] => [
            { type: 'plain', text: '  • ' },
            { type: 'string', text: h },
          ],
        ),
        [{ type: 'plain', text: '' }],
      ]),
    ),
  ]
}

function projectsListOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'ls', ['projects/']),
    ...outputText(profile.projects.map((p) => `${p.slug}/  (${p.category ?? 'app'})`)),
  ]
}

function projectPaneOutput(terminal: TerminalConfig, slug: string): DisplayLine[] {
  const project = profile.projects.find((p) => p.slug === slug)!
  const lines: DisplayLine[] = [
    commandLine(terminal, 'cat', [`projects/${slug}.md`]),
    ...outputLines([
      [{ type: 'keyword', text: project.name }],
      [{ type: 'plain', text: project.summary }],
      [{ type: 'label', text: 'stack: ' }, { type: 'path', text: project.stack.join(', ') }],
      ...(project.url
        ? ([
            [
              { type: 'plain', text: '→ ' },
              { type: 'string', text: project.url, href: project.url },
            ] as Segment[],
          ] as Segment[][])
        : []),
    ]),
  ]
  if (project.image) {
    lines.push({ kind: 'image', image: { src: project.image, alt: project.name }, role: 'output' })
  }
  return lines
}

function contactOutput(terminal: TerminalConfig): DisplayLine[] {
  return [
    commandLine(terminal, 'echo', ['$CONTACT']),
    ...outputLines([
      [{ type: 'label', text: 'Reach out:' }],
      ...profile.contact.map(
        (c): Segment[] => [
          { type: 'plain', text: '  ' },
          { type: 'command', text: c.label },
          { type: 'plain', text: ' → ' },
          { type: 'string', text: c.display, href: c.href },
        ],
      ),
    ]),
  ]
}

export function buildTmuxWindows(terminal: TerminalConfig): TmuxWindowContent[] {
  return [
    {
      id: 'home',
      name: 'home',
      layout: 'split-h',
      panes: [
        { id: 'whoami', title: 'whoami', lines: whoamiOutput(terminal) },
        {
          id: 'profile',
          title: 'profile.jpeg',
          lines: fehOutput(terminal, profile.profileImage),
        },
      ],
    },
    {
      id: 'about',
      name: 'about',
      layout: 'split-h',
      panes: [
        { id: 'bio', title: 'about.txt', lines: aboutOutput(terminal) },
        { id: 'skills', title: 'skills', lines: skillsOutput(terminal) },
      ],
    },
    {
      id: 'experience',
      name: 'experience',
      layout: 'split-h',
      panes: [
        { id: 'jobs', title: 'experience.log', lines: experienceOutput(terminal) },
        { id: 'projls', title: 'projects', lines: projectsListOutput(terminal) },
      ],
    },
    {
      id: 'projects',
      name: 'projects',
      layout: 'grid',
      panes: profile.projects.map((p) => ({
        id: p.slug,
        title: p.slug,
        lines: projectPaneOutput(terminal, p.slug),
      })),
    },
    {
      id: 'contact',
      name: 'contact',
      layout: 'single',
      panes: [{ id: 'contact', title: 'contact', lines: contactOutput(terminal) }],
    },
  ]
}

export const TMUX_WINDOWS = buildTmuxWindows(SHELL_TERMINAL)
