import { Toaster } from './components/Toast'
import { loadMyResult } from './lib/persist'
import { useLocation } from './lib/router'
import { decodeResult } from './lib/share'
import { TeamProvider } from './lib/team'
import { Home } from './pages/Home'
import { Result } from './pages/Result'
import { Team } from './pages/Team'
import { Test } from './pages/Test'

function Page() {
  const { path, shared } = useLocation()
  if (path === '/team') return <Team shared={shared} />
  if (path === '/test') return <Test />
  if (path === '/result') {
    const mine = loadMyResult()
    return mine ? <Result result={mine} mine /> : <Home />
  }
  if (shared !== null) {
    const result = decodeResult(shared)
    return result ? (
      <Result result={result} mine={false} />
    ) : (
      <Home notice="공유 링크가 깨졌거나 일부가 잘렸어요. 보낸 분께 링크를 다시 받아 주세요." />
    )
  }
  return <Home />
}

export const App = () => (
  <TeamProvider>
    <Page />
    <Toaster />
  </TeamProvider>
)
