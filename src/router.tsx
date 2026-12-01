import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

type RouterContextValue = {
  navigate: (to: string) => void
  pathname: string
  search: string
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined)

type Location = { pathname: string; search: string }

function readLocation(): Location {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search,
  }
}

export function Router({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location>(readLocation)

  useEffect(() => {
    const onPop = () => setLocation(readLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback(
    (to: string) => {
      const url = new URL(to, window.location.origin)
      if (url.pathname === location.pathname && url.search === location.search) return
      window.history.pushState(null, '', url.pathname + url.search)
      setLocation({ pathname: url.pathname, search: url.search })
    },
    [location],
  )

  return (
    <RouterContext.Provider value={{ navigate, pathname: location.pathname, search: location.search }}>
      {children}
    </RouterContext.Provider>
  )
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) {
    throw new Error('useRouter must be used within Router')
  }
  return ctx
}
