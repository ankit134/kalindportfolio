interface BlinkingCursorProps {
  active?: boolean
}

/** Block cursor with gap before it (space after prompt text) */
export function BlinkingCursor({ active = true }: BlinkingCursorProps) {
  if (!active) return null
  return <span className="cursor cursor--block" aria-hidden="true" />
}
