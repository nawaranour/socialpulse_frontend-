import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import ErrorBoundary from './ErrorBoundary'

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <>
      <Header />
      <Sidebar />
      <main className="pl-64 pt-16 min-h-screen bg-surface-bright">
        <div className="p-10">
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </>
  )
}