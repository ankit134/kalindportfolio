import { SystemMonitorDesktop } from './components/SystemMonitorDesktop'
import { DesktopTerminalSlot } from './components/DesktopTerminalSlot'
import { DesktopProvider } from './context/DesktopProvider'
import './styles/global.css'
import './styles/monitor.css'
import './styles/shell-prompt.css'
import './styles/terminal.css'
import './styles/tmux.css'

function App() {
  return (
    <DesktopProvider>
      <div className="desktop">
        <SystemMonitorDesktop />
        <DesktopTerminalSlot />
      </div>
    </DesktopProvider>
  )
}

export default App
