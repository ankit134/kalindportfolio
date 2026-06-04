import { useRef } from 'react'
import { useDesktop } from '../context/useDesktop'
import { useTerminalClickOutside } from '../hooks/useTerminalClickOutside'
import { TmuxTerminal } from './TmuxTerminal'

export function DesktopTerminalSlot() {
  const { terminalState, minimizeTerminal } = useDesktop()
  const slotRef = useRef<HTMLDivElement>(null)
  const isMinimized = terminalState === 'minimized'
  const isMaximized = terminalState === 'maximized'
  const isOpen = terminalState === 'open'
  const clickOutsideEnabled = isOpen || isMaximized

  useTerminalClickOutside(clickOutsideEnabled, slotRef, minimizeTerminal)

  if (terminalState === 'closed') return null

  const className = [
    'desktop__terminal',
    isOpen && 'desktop__terminal--open',
    isMinimized && 'desktop__terminal--hidden',
    isMaximized && 'desktop__terminal--maximized',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={slotRef} className={className} aria-hidden={isMinimized}>
      <TmuxTerminal />
    </div>
  )
}
