import { useContext } from 'react'
import { DesktopContext, type DesktopContextValue } from './desktopContext'

export function useDesktop(): DesktopContextValue {
  const ctx = useContext(DesktopContext)
  if (!ctx) throw new Error('useDesktop must be used within DesktopProvider')
  return ctx
}
