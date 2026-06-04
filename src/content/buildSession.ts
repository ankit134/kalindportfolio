import type {
  ContactLink,
  DisplayLine,
  Experience,
  PortfolioProfile,
  ScriptBlock,
  Segment,
  TerminalConfig,
  TerminalImage,
} from './types'

function promptSegment(terminal: TerminalConfig): Segment {
  return {
    type: 'prompt',
    text: `${terminal.user}@${terminal.host}:${terminal.cwd}$ `,
  }
}

function commandLine(
  terminal: TerminalConfig,
  cmd: string,
  args: string[] = [],
): DisplayLine {
  const segments: Segment[] = [promptSegment(terminal), { type: 'command', text: cmd }]
  for (const arg of args) {
    segments.push({ type: 'plain', text: ' ' })
    const isFlag = arg.startsWith('-')
    segments.push({
      type: isFlag ? 'flag' : arg.includes('/') || arg.includes('.') ? 'path' : 'string',
      text: arg,
    })
  }
  return { kind: 'text', segments }
}

function outputLine(text: string, type: Segment['type'] = 'plain'): DisplayLine {
  return { kind: 'text', segments: [{ type, text }] }
}

function outputLines(texts: string[]): DisplayLine[] {
  return texts.map((text) => outputLine(text))
}

function imageLine(image: TerminalImage): DisplayLine {
  return { kind: 'image', image }
}

export function buildSessionLines(
  script: ScriptBlock[],
  terminal: TerminalConfig,
): DisplayLine[] {
  const lines: DisplayLine[] = []

  for (const block of script) {
    if (block.type === 'blank') {
      lines.push({ kind: 'text', segments: [{ type: 'plain', text: '' }] })
      continue
    }
    if (block.type === 'comment') {
      lines.push({ kind: 'text', segments: [{ type: 'comment', text: `# ${block.text}` }] })
      continue
    }
    lines.push(commandLine(terminal, block.cmd, block.args))
    if (block.image) {
      lines.push(imageLine(block.image))
    }
    if (block.outputSegments) {
      for (const segs of block.outputSegments) {
        lines.push({ kind: 'text', segments: segs })
      }
    } else if (block.output) {
      lines.push(...outputLines(block.output))
    }
  }

  return lines
}

export function buildPortfolioScript(profile: PortfolioProfile): ScriptBlock[] {
  const data = profile
  const script: ScriptBlock[] = [
    { type: 'comment', text: 'kalindkoirala.com.np — interactive portfolio shell' },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'whoami',
      output: [],
      outputSegments: [
        [{ type: 'accent', text: data.name }],
        [{ type: 'success', text: data.title }],
        [{ type: 'dim', text: data.tagline }],
        [
          { type: 'label', text: 'location: ' },
          { type: 'path', text: data.location },
          { type: 'plain', text: '  ' },
          { type: 'label', text: 'edu: ' },
          { type: 'path', text: data.education },
        ],
        [
          { type: 'label', text: 'status: ' },
          { type: 'success', text: data.status },
        ],
        ...data.stats.map(
          (s): Segment[] => [
            { type: 'number', text: s.value },
            { type: 'plain', text: ' ' },
            { type: 'dim', text: s.label },
          ],
        ),
      ],
    },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'feh',
      args: ['profile.jpeg'],
      image: data.profileImage,
    },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'cat',
      args: ['about.txt'],
      output: data.bio,
    },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'ls',
      args: ['-la', 'skills/'],
      output: data.skills.map((s) => `${s.padEnd(16, '.')}ts`),
    },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'cat',
      args: ['experience.log'],
      output: [],
      outputSegments: data.experience.flatMap((job: Experience) => [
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
    },
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'ls',
      args: ['projects/'],
      output: data.projects.map((p) => `${p.slug}/  (${p.category ?? 'app'})`),
    },
  ]

  for (const project of data.projects) {
    script.push(
      { type: 'blank' },
      {
        type: 'command',
        cmd: 'cat',
        args: [`projects/${project.slug}.md`],
        image: project.image
          ? { src: project.image, alt: project.name }
          : undefined,
        outputSegments: [
          [{ type: 'keyword', text: project.name }],
          [{ type: 'plain', text: project.summary }],
          [
            { type: 'label', text: 'stack: ' },
            { type: 'path', text: project.stack.join(', ') },
          ],
          ...(project.url
            ? [
                [
                  { type: 'plain', text: '→ ' },
                  { type: 'string', text: project.url, href: project.url },
                ] as Segment[],
              ]
            : []),
        ],
      },
    )
  }

  script.push(
    { type: 'blank' },
    {
      type: 'command',
      cmd: 'echo',
      args: ['$CONTACT'],
      output: [],
      outputSegments: [
        [{ type: 'label', text: 'Reach out:' }],
        ...data.contact.map(
          (c: ContactLink): Segment[] => [
            { type: 'plain', text: '  ' },
            { type: 'command', text: c.label },
            { type: 'plain', text: ' → ' },
            { type: 'string', text: c.display, href: c.href },
          ],
        ),
        [{ type: 'plain', text: '' }],
        [
          {
            type: 'comment',
            text: 'Session loaded. Type commands (help) or press ↑ for history.',
          },
        ],
      ],
    },
  )

  return script
}

export function getPromptPrefix(terminal: TerminalConfig): string {
  return `${terminal.user}@${terminal.host}:${terminal.cwd}$ `
}
