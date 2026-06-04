export type TokenType =
  | 'prompt'
  | 'dollar'
  | 'root'
  | 'command'
  | 'flag'
  | 'string'
  | 'path'
  | 'comment'
  | 'keyword'
  | 'label'
  | 'number'
  | 'accent'
  | 'dim'
  | 'success'
  | 'plain'

export interface Segment {
  type: TokenType
  text: string
  href?: string
}

export interface TerminalImage {
  src: string
  alt: string
  caption?: string
}

export type DisplayLineRole = 'output' | 'prompt' | 'prompt-history'

export interface DisplayLine {
  kind?: 'text' | 'image'
  segments?: Segment[]
  image?: TerminalImage
  role?: DisplayLineRole
}

export interface CommandBlock {
  type: 'command'
  cmd: string
  args?: string[]
  output?: string[]
  outputSegments?: Segment[][]
  image?: TerminalImage
}

export interface BlankBlock {
  type: 'blank'
}

export interface CommentBlock {
  type: 'comment'
  text: string
}

export type ScriptBlock = CommandBlock | BlankBlock | CommentBlock

export interface SiteMeta {
  title: string
  description: string
  author: string
}

export interface TerminalConfig {
  user: string
  host: string
  cwd: string
}

export interface ContactLink {
  label: string
  href: string
  display: string
}

export interface Project {
  slug: string
  name: string
  summary: string
  stack: string[]
  url?: string
  image?: string
  category?: 'mobile' | 'web'
}

export interface Experience {
  role: string
  company: string
  period: string
  highlights: string[]
}

export interface PortfolioProfile {
  name: string
  title: string
  tagline: string
  location: string
  education: string
  status: string
  stats: { label: string; value: string }[]
  bio: string[]
  skills: string[]
  experience: Experience[]
  projects: Project[]
  contact: ContactLink[]
  profileImage: TerminalImage
}

export interface PortfolioContent {
  siteMeta: SiteMeta
  terminal: TerminalConfig
  profile: PortfolioProfile
  sessionScript: ScriptBlock[]
}
