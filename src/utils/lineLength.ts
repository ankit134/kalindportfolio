import type { DisplayLine } from '../content/types'

export function isImageLine(line: DisplayLine): boolean {
  return line.kind === 'image' || Boolean(line.image)
}

export function lineCharCount(line: DisplayLine): number {
  if (isImageLine(line)) return 0
  const segments = line.segments ?? []
  return segments.reduce((sum, seg) => sum + seg.text.length, 0)
}

export function sliceLine(line: DisplayLine, visibleChars: number): DisplayLine {
  if (isImageLine(line)) return line

  if (visibleChars <= 0) {
    return { kind: 'text', segments: [], role: line.role }
  }

  const segments = line.segments ?? []
  let remaining = visibleChars
  const sliced: DisplayLine['segments'] = []

  for (const seg of segments) {
    if (remaining <= 0) break
    if (seg.text.length <= remaining) {
      sliced.push(seg)
      remaining -= seg.text.length
    } else {
      sliced.push({ ...seg, text: seg.text.slice(0, remaining) })
      remaining = 0
    }
  }

  return { kind: 'text', segments: sliced, role: line.role }
}
