import { useEffect, useState, useSyncExternalStore } from 'react'
import Brand, { BrandMark } from './components/Brand'
import NotificationIcon from './components/NotificationIcon'
import Login from './pages/Login'
import DashboardPage from './pages/DashboardPage'
import NotificationsPage from './pages/NotificationsPage'
import PasswordPage from './pages/PasswordPage'
import ProjectsPage from './pages/ProjectsPage'
import { ClassesPage, ExamsPage } from './pages/SchedulePage'
import AssignmentsPage from './pages/student/AssignmentsPage'
import InstructorAssignmentsPage from './pages/InstructorAssignmentsPage'
import PublicSite from './pages/PublicSite'
import { api, hasToken, logout } from './services/api'

const PAGES = [
  { path: '#dashboard', title: 'Dashboard', icon: '⌂', roles: ['student', 'instructor', 'coordinator'], Page: DashboardPage },
  { path: '#classes', title: 'My timetable', icon: '▦', roles: ['student', 'instructor', 'coordinator'], Page: ClassesPage },
  { path: '#exams', title: 'Examinations', icon: '◷', roles: ['student', 'instructor', 'coordinator'], Page: ExamsPage },
  { path: '#assignments', title: 'Assignments', icon: '✓', roles: ['student'], Page: AssignmentsPage },
  { path: '#assignments', title: 'Assignments', icon: '✓', roles: ['instructor'], Page: InstructorAssignmentsPage },
  { path: '#projects', title: 'Projects', icon: '◇', roles: ['student', 'instructor'], Page: ProjectsPage },
  { path: '#notifications', title: 'Notifications', icon: <NotificationIcon />, roles: ['student', 'instructor', 'coordinator'], Page: NotificationsPage },
  { path: '#password', title: 'Change password', icon: '⚿', roles: ['student', 'instructor', 'coordinator'], Page: PasswordPage },
]

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function AppShell({ user, page, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [count, setCount] = useState(0)
  const path = page.current.path

  // refresh the bell on page change and when a page reloads its data
  useEffect(() => {
    const load = () => api('notifications/unread/').then((d) => setCount(d.count)).catch(() => {})
    load()
    window.addEventListener('notes', load)
    return () => window.removeEventListener('notes', load)
  }, [path])
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Brand className="brand-sidebar" href="#dashboard" />
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Application navigation">
          {page.allowed.map((item) => <a key={item.path} href={item.path} aria-current={item === page.current ? 'page' : undefined} onClick={() => setMenuOpen(false)}><span className="nav-icon">{item.icon}</span>{item.title}</a>)}
        </nav>
        <div className="sidebar-bottom"><div className="profile-row"><span className="avatar">{(user.full_name || user.username).slice(0, 1).toUpperCase()}</span><span className="profile-copy"><strong>{user.full_name || user.username}</strong><small>{user.role}</small></span><button className="icon-button logout-button" onClick={onLogout} title="Log out" aria-label="Log out">↗</button></div></div>
      </aside>
      <div className="app-main">
        <header className="app-topbar"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMenuOpen(!menuOpen)}>☰</button><div className="topbar-context"><span>Academic workspace</span><b>/</b><strong>{page.current.title}</strong></div><div className="topbar-user"><a className="topbar-notice" href="#notifications" aria-label={`Notifications, ${count} unread`}><NotificationIcon />{count > 0 && <b className="bell-count">{count}</b>}</a><span className="avatar avatar-small">{(user.full_name || user.username).slice(0, 1).toUpperCase()}</span><span>{user.full_name || user.username}</span></div></header>
        <main className="workspace-content"><page.current.Page user={user} /></main>
      </div>
    </div>
  )
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(hasToken)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!hasToken()) return
    api('auth/me/').then(setUser).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (user && (!hash || hash === '#login' || hash === '#home')) {
      window.location.hash = '#dashboard'
    }
  }, [user, hash])

  async function handleLogout() {
    await logout().catch(() => {})
    setUser(null)
    window.location.hash = ''
  }

  if (loading) return <div className="loading-screen"><BrandMark /><p>Loading your workspace…</p></div>
  if (!user) return hash === '#login' ? <Login onLogin={setUser} /> : <PublicSite error={error} />

  if (user.must_change_password) {
    return (
      <main className="workspace-content">
        <p>Change the password you were given to continue.</p>
        <PasswordPage onDone={() => setUser({ ...user, must_change_password: false })} />
        <button className="button button-quiet" onClick={handleLogout}>Log out</button>
      </main>
    )
  }

  const adminUrl = new URL(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/', window.location.href)
  adminUrl.pathname = '/admin/'
  const allowed = PAGES.filter((page) => page.roles.includes(user.role)).map((page) => (
    user.role === 'coordinator' && page.path === '#classes' ? { ...page, title: 'Manage classes' } : page
  ))
  const current = allowed.find((page) => page.path === hash) || allowed[0]
  if (!current) return <main className="access-state"><BrandMark /><h1>Administrator access</h1><p>Manage user accounts, courses, sections and rooms in Django Admin. Sign in there with your administrator account.</p><a className="button button-primary" href={adminUrl.href}>Open Django Admin</a><button className="button button-quiet" onClick={handleLogout}>Log out</button></main>
  return <AppShell user={user} page={{ allowed, current }} onLogout={handleLogout} />
}
