import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DisplayLine } from '../content/types'
import { isImageLine, lineCharCount, sliceLine } from '../utils/lineLength'

export interface TypewriterOptions {
  charsPerTick?: number
  tickMs?: number
  pauseBetweenLinesMs?: number
  imagePauseMs?: number
}

export interface TypewriterState {
  visibleLines: DisplayLine[]
  activeLineIndex: number
  activeCharIndex: number
  isComplete: boolean
  showCursor: boolean
  skip: () => void
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = () => setReduced(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return reduced
}

export function useTypewriter(
  lines: DisplayLine[],
  options: TypewriterOptions = {},
): TypewriterState {
  const {
    charsPerTick = 2,
    tickMs = 28,
    pauseBetweenLinesMs = 120,
    imagePauseMs = 400,
  } = options

  const reducedMotion = usePrefersReducedMotion()
  const lineLengths = useMemo(() => lines.map(lineCharCount), [lines])

  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const finishLineOnNextSkip = useRef(false)
  const betweenLinesRef = useRef(false)

  const isComplete = lineIndex >= lines.length

  const finishAll = useCallback(() => {
    setLineIndex(lines.length)
    setCharIndex(0)
    betweenLinesRef.current = false
    finishLineOnNextSkip.current = false
  }, [lines.length])

  const skip = useCallback(() => {
    if (isComplete) return

    const currentLen = lineLengths[lineIndex] ?? 0

    if (charIndex < currentLen || isImageLine(lines[lineIndex])) {
      setCharIndex(currentLen)
      finishLineOnNextSkip.current = true
      return
    }

    if (finishLineOnNextSkip.current) {
      finishAll()
      finishLineOnNextSkip.current = false
      return
    }

    finishAll()
  }, [charIndex, finishAll, isComplete, lineIndex, lineLengths, lines])

  useEffect(() => {
    if (reducedMotion || isComplete) return

    const currentLine = lines[lineIndex]
    const currentLen = lineLengths[lineIndex] ?? 0

    if (isImageLine(currentLine)) {
      if (betweenLinesRef.current) return undefined
      betweenLinesRef.current = true
      const timeout = window.setTimeout(() => {
        betweenLinesRef.current = false
        setLineIndex((i) => i + 1)
        setCharIndex(0)
      }, imagePauseMs)
      return () => {
        window.clearTimeout(timeout)
        betweenLinesRef.current = false
      }
    }

    if (charIndex >= currentLen) {
      if (betweenLinesRef.current) return undefined
      betweenLinesRef.current = true
      const timeout = window.setTimeout(() => {
        betweenLinesRef.current = false
        setLineIndex((i) => i + 1)
        setCharIndex(0)
      }, pauseBetweenLinesMs)
      return () => {
        window.clearTimeout(timeout)
        betweenLinesRef.current = false
      }
    }

    betweenLinesRef.current = false
    const interval = window.setInterval(() => {
      setCharIndex((c) => Math.min(c + charsPerTick, currentLen))
    }, tickMs)

    return () => window.clearInterval(interval)
  }, [
    charIndex,
    charsPerTick,
    imagePauseMs,
    isComplete,
    lineIndex,
    lineLengths,
    lines,
    pauseBetweenLinesMs,
    reducedMotion,
    tickMs,
  ])

  const visibleLines = useMemo(() => {
    if (reducedMotion || isComplete) return lines

    const result: DisplayLine[] = []
    for (let i = 0; i < lineIndex; i++) {
      result.push(lines[i])
    }

    if (lineIndex < lines.length) {
      const current = lines[lineIndex]
      if (isImageLine(current)) {
        result.push(current)
      } else {
        const len = lineLengths[lineIndex] ?? 0
        if (charIndex > 0) {
          result.push(sliceLine(current, charIndex))
        } else if (len === 0) {
          result.push(current)
        } else {
          result.push({ kind: 'text', segments: [] })
        }
      }
    }

    return result
  }, [charIndex, isComplete, lineIndex, lineLengths, lines, reducedMotion])

  if (reducedMotion) {
    return {
      visibleLines: lines,
      activeLineIndex: lines.length,
      activeCharIndex: 0,
      isComplete: true,
      showCursor: false,
      skip: () => undefined,
    }
  }

  return {
    visibleLines,
    activeLineIndex: lineIndex,
    activeCharIndex: charIndex,
    isComplete,
    showCursor: true,
    skip,
  }
}
