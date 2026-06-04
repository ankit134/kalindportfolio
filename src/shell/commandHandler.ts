import { commandLine } from '../content/promptUtils'
import type {
  DisplayLine,
  PortfolioProfile,
  Segment,
  TerminalConfig,
} from '../content/types'

function textOutput(lines: Segment[][]): DisplayLine[] {
  return lines.map((segments) => ({
    kind: 'text' as const,
    segments,
    role: 'output' as const,
  }))
}

function normalizeArgs(args: string[]): string[] {
  return args.map((a) => a.replace(/\/$/, ''))
}

export function executeCommand(
  input: string,
  profile: PortfolioProfile,
  terminal: TerminalConfig,
): DisplayLine[] {
  const trimmed = input.trim()
  if (!trimmed) return []

  const parts = trimmed.split(/\s+/)
  const cmd = parts[0].toLowerCase()
  const args = normalizeArgs(parts.slice(1))

  const promptLine = (out: DisplayLine[]): DisplayLine[] => [
    commandLine(terminal, trimmed, [], 'current'),
    ...out,
  ]

  switch (cmd) {
    case 'help':
      return promptLine(
        textOutput([
          [{ type: 'comment', text: 'Available commands:' }],
          [{ type: 'command', text: 'whoami' }, { type: 'dim', text: ' — identity' }],
          [{ type: 'command', text: 'cat about.txt' }, { type: 'dim', text: ' — bio' }],
          [{ type: 'command', text: 'feh profile.jpeg' }, { type: 'dim', text: ' — profile image' }],
          [{ type: 'command', text: 'ls -la skills/' }, { type: 'dim', text: ' — skills' }],
          [{ type: 'command', text: 'cat experience.log' }, { type: 'dim', text: ' — work history' }],
          [{ type: 'command', text: 'ls projects/' }, { type: 'dim', text: ' — project list' }],
          [
            { type: 'command', text: 'cat projects/<slug>.md' },
            { type: 'dim', text: ' — project detail' },
          ],
          [{ type: 'command', text: 'echo $CONTACT' }, { type: 'dim', text: ' — contact links' }],
          [{ type: 'command', text: 'clear' }, { type: 'dim', text: ' — clear extra output' }],
        ]),
      )

    case 'clear':
      return [{ kind: 'text', segments: [{ type: 'comment', text: '# screen cleared' }] }]

    case 'whoami':
      return promptLine(
        textOutput([
          [{ type: 'accent', text: profile.name }],
          [{ type: 'success', text: profile.title }],
          [{ type: 'dim', text: profile.tagline }],
        ]),
      )

    case 'feh':
      if (args[0] === 'profile.jpeg') {
        return promptLine([
          {
            kind: 'image',
            image: profile.profileImage,
          },
        ])
      }
      return promptLine(
        textOutput([[{ type: 'string', text: `feh: cannot open '${args[0] ?? ''}'` }]]),
      )

    case 'cat': {
      const target = args.join(' ')
      if (target === 'about.txt') {
        return promptLine(
          textOutput(profile.bio.map((line) => [{ type: 'plain', text: line }])),
        )
      }
      if (target === 'experience.log') {
        return promptLine(
          textOutput(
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
        )
      }
      const projectMatch = target.match(/^projects\/(.+)\.md$/)
      if (projectMatch) {
        const slug = projectMatch[1]
        const project = profile.projects.find((p) => p.slug === slug)
        if (!project) {
          return promptLine(
            textOutput([
              [{ type: 'string', text: `cat: projects/${slug}.md: No such file` }],
            ]),
          )
        }
        const lines: Segment[][] = [
          [{ type: 'keyword', text: project.name }],
          [{ type: 'plain', text: project.summary }],
          [
            { type: 'label', text: 'stack: ' },
            { type: 'path', text: project.stack.join(', ') },
          ],
        ]
        if (project.url) {
          lines.push([
            { type: 'plain', text: '→ ' },
            { type: 'string', text: project.url, href: project.url },
          ])
        }
        const out: DisplayLine[] = textOutput(lines)
        if (project.image) {
          out.push({
            kind: 'image',
            image: { src: project.image, alt: project.name },
          })
        }
        return promptLine(out)
      }
      return promptLine(
        textOutput([[{ type: 'string', text: `cat: ${target}: No such file` }]]),
      )
    }

    case 'ls': {
      const joined = args.join(' ').toLowerCase()
      if (joined.includes('skills')) {
        return promptLine(
          textOutput(
            profile.skills.map((s) => [
              { type: 'path', text: `${s.padEnd(16, '.')}ts` },
            ]),
          ),
        )
      }
      if (joined.includes('projects')) {
        return promptLine(
          textOutput(
            profile.projects.map((p) => [
              { type: 'path', text: `${p.slug}/` },
              { type: 'dim', text: `  ${p.category ?? 'app'}` },
            ]),
          ),
        )
      }
      return promptLine(
        textOutput([
          [{ type: 'string', text: `ls: cannot access '${args.join(' ')}': No such file` }],
        ]),
      )
    }

    case 'echo':
      if (args.join(' ') === '$CONTACT') {
        return promptLine(
          textOutput([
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
        )
      }
      return promptLine(
        textOutput([[{ type: 'plain', text: args.join(' ') }]]),
      )

    default:
      return promptLine(
        textOutput([
          [
            { type: 'string', text: `${cmd}: command not found` },
            { type: 'dim', text: ' (type help)' },
          ],
        ]),
      )
  }
}
