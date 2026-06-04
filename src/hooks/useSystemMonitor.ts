import { useEffect, useRef, useState } from 'react'
import type { TerminalWindowState } from '../context/desktopContext'

export interface CpuCore {
  id: number
  usage: number
}

export interface ProcessRow {
  pid: number
  user: string
  cpu: number
  mem: number
  command: string
}

export interface SystemSnapshot {
  hostname: string
  uptime: string
  load: [number, number, number]
  user: string
  group: string
  diskUsed: number
  diskTotal: number
  memoryUsed: number
  memoryTotal: number
  cache: number
  swapUsed: number
  swapTotal: number
  cores: CpuCore[]
  temperature: number
  netDownMbps: number
  netUpMbps: number
  processes: ProcessRow[]
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

function jitter(value: number, delta: number, min = 0, max = 100): number {
  return clamp(value + (Math.random() - 0.5) * delta, min, max)
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${d}d ${h}h ${m}m`
}

function findPortfolio(prev: SystemSnapshot | null): ProcessRow | undefined {
  return prev?.processes.find((p) => p.command === 'portfolio')
}

function createSnapshot(
  prev: SystemSnapshot | null,
  tick: number,
  terminalState: TerminalWindowState,
): SystemSnapshot {
  const coreCount = 8
  const baseCpu = prev?.cores.map((c) => c.usage) ?? Array.from({ length: coreCount }, () => 15 + Math.random() * 25)

  const cores: CpuCore[] = baseCpu.map((usage, id) => ({
    id,
    usage: jitter(usage, 12, 2, 98),
  }))

  const diskUsed = jitter(prev?.diskUsed ?? 42, 0.4, 28, 78)
  const memoryUsed = jitter(prev?.memoryUsed ?? 58, 1.2, 35, 92)
  const cache = jitter(prev?.cache ?? 24, 0.8, 8, 45)
  const swapUsed = jitter(prev?.swapUsed ?? 12, 0.6, 0, 65)
  const temperature = jitter(prev?.temperature ?? 52, 2.5, 38, 78)
  const netDownMbps = jitter(prev?.netDownMbps ?? 18, 8, 0.5, 120)
  const netUpMbps = jitter(prev?.netUpMbps ?? 6, 4, 0.2, 45)

  const prevPortfolio = findPortfolio(prev)

  const processes: ProcessRow[] =
    terminalState === 'closed'
      ? []
      : [
          {
            pid: 4242,
            user: 'kalind',
            cpu:
              terminalState === 'minimized'
                ? jitter(prevPortfolio?.cpu ?? 3, 4, 0.2, 12)
                : jitter(prevPortfolio?.cpu ?? 22, 10, 6, 60),
            mem:
              terminalState === 'minimized'
                ? jitter(prevPortfolio?.mem ?? 6, 3, 1, 18)
                : jitter(prevPortfolio?.mem ?? 14, 5, 3, 40),
            command: 'portfolio',
          },
        ]

  const uptimeSec = 86400 * 14 + tick * 2

  return {
    hostname: 'vps-kathmandu-01',
    uptime: formatUptime(uptimeSec),
    load: [
      Number(jitter(prev?.load[0] ?? 0.42, 0.15, 0.05, 2.5).toFixed(2)),
      Number(jitter(prev?.load[1] ?? 0.38, 0.12, 0.05, 2.2).toFixed(2)),
      Number(jitter(prev?.load[2] ?? 0.35, 0.1, 0.05, 2).toFixed(2)),
    ],
    user: 'kalind',
    group: 'kalind',
    diskUsed,
    diskTotal: 100,
    memoryUsed,
    memoryTotal: 100,
    cache,
    swapUsed,
    swapTotal: 100,
    cores,
    temperature,
    netDownMbps,
    netUpMbps,
    processes,
  }
}

export function useSystemMonitor(
  terminalState: TerminalWindowState,
  intervalMs = 1100,
): SystemSnapshot {
  const [snapshot, setSnapshot] = useState<SystemSnapshot>(() =>
    createSnapshot(null, 0, terminalState),
  )
  const tickRef = useRef(0)
  const terminalStateRef = useRef(terminalState)

  useEffect(() => {
    terminalStateRef.current = terminalState
    setSnapshot((prev) => createSnapshot(prev, tickRef.current, terminalState))
  }, [terminalState])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ms = prefersReduced ? intervalMs * 4 : intervalMs

    const id = window.setInterval(() => {
      tickRef.current += 1
      setSnapshot((prev) =>
        createSnapshot(prev, tickRef.current, terminalStateRef.current),
      )
    }, ms)

    return () => window.clearInterval(id)
  }, [intervalMs])

  return snapshot
}
