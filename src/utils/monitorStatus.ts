export type MonitorStatus = 'ok' | 'warn' | 'critical'

/** Maps metrics to ok / warn / critical tiers (styled as grey scale in monitor.css) */
export function statusFromPercent(value: number): MonitorStatus {
  if (value >= 85) return 'critical'
  if (value >= 60) return 'warn'
  return 'ok'
}

export function statusFromTemperature(celsius: number): MonitorStatus {
  if (celsius >= 72) return 'critical'
  if (celsius >= 58) return 'warn'
  return 'ok'
}

export function statusFromLoad(load: number): MonitorStatus {
  if (load >= 2) return 'critical'
  if (load >= 1) return 'warn'
  return 'ok'
}

export function statusFromNetwork(mbps: number): MonitorStatus {
  if (mbps >= 80) return 'critical'
  if (mbps >= 40) return 'warn'
  return 'ok'
}

export function statusFromProcessCpu(cpu: number): MonitorStatus {
  if (cpu >= 30) return 'critical'
  if (cpu >= 15) return 'warn'
  return 'ok'
}

export function statusFromProcessMem(mem: number): MonitorStatus {
  if (mem >= 20) return 'critical'
  if (mem >= 10) return 'warn'
  return 'ok'
}

export function worstStatus(...statuses: MonitorStatus[]): MonitorStatus {
  if (statuses.includes('critical')) return 'critical'
  if (statuses.includes('warn')) return 'warn'
  return 'ok'
}

export function statusClass(status: MonitorStatus): string {
  return `monitor-status--${status}`
}
