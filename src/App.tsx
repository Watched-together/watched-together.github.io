import { useCallback, useState, type FC } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { AuthProvider } from './contexts/AuthContext'
import { LanguageProvider } from './contexts/LanguageContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Search } from './pages/Search'
import { Show } from './pages/Show'
import { Settings } from './pages/Settings'
import { Trending } from './pages/Trending'
import { User } from './pages/User'
import { Watchlist } from './pages/Watchlist'
import { useRouter } from './router'

function matchRoute(pathname: string): FC {
  if (pathname.startsWith('/show/')) return Show
  if (pathname === '/user') return User
  if (pathname === '/settings') return Settings
  switch (pathname) {
    case '/trending':
      return Trending
    case '/search':
      return Search
    case '/watchlist':
      return Watchlist
    case '/login':
      return Login
    case '/register':
      return Register
    default:
      return Home
  }
}

export default function App() {
  const { navigate, pathname } = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const Route = matchRoute(pathname)

  const go = useCallback(
    (to: string) => {
      setMenuOpen(false)
      navigate(to)
    },
    [navigate],
  )

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <div className="app-shell">
            <Header navigate={go} onMenu={() => setMenuOpen((value) => !value)} />
            <div className="app-body">
              {menuOpen && (
                <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />
              )}
              <Sidebar
                navigate={go}
                current={pathname}
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
              />
              <main className="app-main">
                <div className="container">
                  <Route />
                </div>
              </main>
            </div>
          </div>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
