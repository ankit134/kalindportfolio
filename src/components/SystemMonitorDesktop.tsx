import { DesktopShell } from './DesktopShell'
import { useSystemMonitor } from '../hooks/useSystemMonitor'
import { useDesktop } from '../context/useDesktop'
import {
  statusClass,
  statusFromLoad,
  statusFromNetwork,
  statusFromPercent,
  statusFromProcessCpu,
  statusFromProcessMem,
  statusFromTemperature,
  worstStatus,
} from '../utils/monitorStatus'

function metricStatus(used: number, total: number) {
  return statusFromPercent((used / total) * 100)
}

export function SystemMonitorDesktop() {
  const { restoreTerminal, terminalState } = useDesktop()
  const s = useSystemMonitor(terminalState)

  const loadStatus = worstStatus(
    statusFromLoad(s.load[0]),
    statusFromLoad(s.load[1]),
    statusFromLoad(s.load[2]),
  )
  const tempStatus = statusFromTemperature(s.temperature)
  const downStatus = statusFromNetwork(s.netDownMbps)
  const upStatus = statusFromNetwork(s.netUpMbps)

  return (
    <div className="monitor-desktop" aria-hidden="true">
      <div className="monitor-desktop__top">
        <div className="monitor-desktop__metrics">
          <section className="monitor-panel monitor-panel--host">
            <h2 className="monitor-panel__title">// system</h2>
            <dl className="monitor-kv">
              <div>
                <dt>host</dt>
                <dd className="monitor-value">{s.hostname}</dd>
              </div>
              <div>
                <dt>uptime</dt>
                <dd className="monitor-value">{s.uptime}</dd>
              </div>
              <div>
                <dt>load</dt>
                <dd className={statusClass(loadStatus)}>
                  {s.load[0]} {s.load[1]} {s.load[2]}
                </dd>
              </div>
              <div>
                <dt>user</dt>
                <dd className="monitor-value">{s.user}</dd>
              </div>
              <div>
                <dt>group</dt>
                <dd className="monitor-value">{s.group}</dd>
              </div>
              <div>
                <dt>temp</dt>
                <dd className={statusClass(tempStatus)}>{s.temperature.toFixed(1)}°C</dd>
              </div>
            </dl>
          </section>

          <section className="monitor-panel monitor-panel--storage">
            <h2 className="monitor-panel__title">// disk · memory</h2>
            <dl className="monitor-kv">
              <div>
                <dt>disk</dt>
                <dd className={statusClass(metricStatus(s.diskUsed, s.diskTotal))}>
                  {s.diskUsed.toFixed(1)}% / {s.diskTotal.toFixed(0)}%
                </dd>
              </div>
              <div>
                <dt>memory</dt>
                <dd className={statusClass(metricStatus(s.memoryUsed, s.memoryTotal))}>
                  {s.memoryUsed.toFixed(1)}% / {s.memoryTotal.toFixed(0)}%
                </dd>
              </div>
              <div>
                <dt>cache</dt>
                <dd className={statusClass(metricStatus(s.cache, s.memoryTotal))}>
                  {s.cache.toFixed(1)}% / {s.memoryTotal.toFixed(0)}%
                </dd>
              </div>
              <div>
                <dt>swap</dt>
                <dd className={statusClass(metricStatus(s.swapUsed, s.swapTotal))}>
                  {s.swapUsed.toFixed(1)}% / {s.swapTotal.toFixed(0)}%
                </dd>
              </div>
            </dl>
          </section>

          <section className="monitor-panel monitor-panel--cpu">
            <h2 className="monitor-panel__title">// processor</h2>
            <dl className="monitor-kv monitor-kv--cores">
              {s.cores.map((core) => {
                const status = statusFromPercent(core.usage)
                return (
                  <div key={core.id}>
                    <dt>cpu{core.id}</dt>
                    <dd className={statusClass(status)}>{core.usage.toFixed(0)}%</dd>
                  </div>
                )
              })}
            </dl>
          </section>

          <section className="monitor-panel monitor-panel--net">
            <h2 className="monitor-panel__title">// network</h2>
            <dl className="monitor-kv">
              <div>
                <dt>down</dt>
                <dd className={statusClass(downStatus)}>{s.netDownMbps.toFixed(1)} Mbps</dd>
              </div>
              <div>
                <dt>up</dt>
                <dd className={statusClass(upStatus)}>{s.netUpMbps.toFixed(1)} Mbps</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <DesktopShell />

      <div className="monitor-desktop__bottom">
        <section className="monitor-panel monitor-panel--proc monitor-panel--interactive">
          <h2 className="monitor-panel__title">// processes</h2>
          <table className="monitor-proc">
            <thead>
              <tr>
                <th>pid</th>
                <th>user</th>
                <th>cpu%</th>
                <th>mem%</th>
                <th>command</th>
              </tr>
            </thead>
            <tbody>
              {s.processes.map((p) => {
                const cpuStatus = statusFromProcessCpu(p.cpu)
                const memStatus = statusFromProcessMem(p.mem)
                const isPortfolio = p.command === 'portfolio'
                const isMinimized = terminalState === 'minimized'
                const clickable = isPortfolio && isMinimized
                const isDockTarget = isPortfolio && isMinimized
                const commandLabel =
                  isPortfolio && isMinimized ? `${p.command} (minimized)` : p.command

                const handleRestore = () => {
                  if (clickable) restoreTerminal()
                }

                return (
                  <tr
                    key={`${p.pid}-${p.command}`}
                    className={
                      isDockTarget
                        ? 'monitor-proc__row--clickable monitor-proc__row--dock-target'
                        : isPortfolio
                          ? 'monitor-proc__row--portfolio'
                          : undefined
                    }
                    onClick={(e) => {
                      e.stopPropagation()
                      if (clickable) handleRestore()
                    }}
                    onKeyDown={
                      clickable
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              handleRestore()
                            }
                          }
                        : undefined
                    }
                    tabIndex={clickable ? 0 : undefined}
                    role={clickable ? 'button' : undefined}
                    title={
                      clickable
                        ? 'Click to restore portfolio terminal'
                        : isPortfolio
                          ? 'Portfolio tmux session'
                          : undefined
                    }
                  >
                    <td className="monitor-muted">{p.pid}</td>
                    <td className="monitor-value">{p.user}</td>
                    <td className={statusClass(cpuStatus)}>{p.cpu.toFixed(1)}</td>
                    <td className={statusClass(memStatus)}>{p.mem.toFixed(1)}</td>
                    <td className="monitor-value">{commandLabel}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  )
}
