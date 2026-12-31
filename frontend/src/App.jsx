import { useEffect, useState, useSyncExternalStore } from 'react'
import Login from './pages/Login'
import DashboardPage from './pages/DashboardPage'
import NotificationsPage from './pages/NotificationsPage'
import ProjectsPage from './pages/ProjectsPage'
import { ClassesPage, ExamsPage } from './pages/SchedulePage'
import AssignmentsPage from './pages/student/AssignmentsPage'
import { api, hasToken, logout } from './services/api'

// Each page lists the roles that may open it. Django checks roles too.
const PAGES = [
  { path: '#dashboard', title: 'Dashboard', roles: ['student', 'instructor', 'coordinator'], Page: DashboardPage },
  { path: '#classes', title: 'Timetable', roles: ['student', 'instructor', 'coordinator'], Page: ClassesPage },
  { path: '#exams', title: 'Exams', roles: ['student', 'instructor', 'coordinator'], Page: ExamsPage },
  { path: '#assignments', title: 'Assignments', roles: ['student'], Page: AssignmentsPage },
  { path: '#projects', title: 'Projects', roles: ['student', 'instructor'], Page: ProjectsPage },
  { path: '#notifications', title: 'Notifications', roles: ['student', 'instructor', 'coordinator'], Page: NotificationsPage },
]

// The part of the address after # decides which page shows
function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(hasToken)
  const [error, setError] = useState('')

  // After a page refresh, use the saved token to get the user again
  useEffect(() => {
    if (!hasToken()) return
    api('auth/me/')
      .then(setUser)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleLogout() {
    await logout().catch(() => {})
    window.location.hash = ''
    setUser(null)
  }

  if (loading) return <p className="page">Loading...</p>
  if (!user) return <>{error && <p className="page" role="alert">{error}</p>}<Login onLogin={setUser} /></>

  const allowed = PAGES.filter((page) => page.roles.includes(user.role))
  const current = allowed.find((page) => page.path === hash) || allowed[0]

  return (
    <main className="page">
      <nav>
        {allowed.map((page) => (
          <a key={page.path} href={page.path} aria-current={page === current ? 'page' : undefined}>
            {page.title}
          </a>
        ))}
        <span>{user.full_name} ({user.role})</span>
        <button type="button" onClick={handleLogout}>Log out</button>
      </nav>
      {current
        ? <current.Page user={user} />
        : <p>Administrators manage data in Django Admin: http://127.0.0.1:8000/admin/</p>}
    </main>
  )
}
