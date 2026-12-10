import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useJobBoardStore } from '../features/applications/state/useJobBoardStore'

export function MainLayout() {
  const savedCount = useJobBoardStore((state) => state.savedJobIds.length)
  const applicationCount = useJobBoardStore((state) => state.applications.length)
  const theme = useJobBoardStore((state) => state.theme)
  const toggleTheme = useJobBoardStore((state) => state.toggleTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme)
  }, [theme])

  return (
    <div className="app-shell">
      <header className="site-header">
        <nav className="navbar navbar-expand-lg">
          <div className="container">
            <Link className="navbar-brand fw-bold" to="/jobs"><span className="brand-mark">J</span> Job Board</Link>
            <div className="navbar-nav ms-auto flex-row align-items-center gap-1 gap-sm-2">
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/jobs">Вакансії</NavLink>
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/saved">
                Збережені <span className="nav-count">{savedCount}</span>
              </NavLink>
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/applications">
                Мої відгуки <span className="nav-count">{applicationCount}</span>
              </NavLink>
              <button className="theme-toggle" onClick={toggleTheme} type="button" aria-label={`Увімкнути ${theme === 'light' ? 'темну' : 'світлу'} тему`}>
                {theme === 'light' ? '☾' : '☀'}
              </button>
            </div>
          </div>
        </nav>
      </header>
      <main className="container page-container">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>© {new Date().getFullYear()} Job Board</span>
          <span>Віддалена робота — ближче, ніж здається.</span>
        </div>
      </footer>
    </div>
  )
}
