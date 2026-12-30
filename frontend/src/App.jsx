import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Login from './pages/Login.jsx'
import { getMe, hasToken, logout } from './services/api'

// Add `roles` to allow only those roles. Without it, any logged-in user can open the page.
const PAGES = [
  { path: '/dashboard', title: 'Dashboard' },
  { path: '/timetable', title: 'Timetable' },
  { path: '/exams', title: 'Exams' },
  { path: '/assignments', title: 'Assignments' },
  { path: '/projects', title: 'Projects' },
  { path: '/notifications', title: 'Notifications' },
  { path: '/classes', title: 'Class list', roles: ['coordinator'] },
]

function Placeholder({ title, user, onLogout }) {
  return (
    <main className="page">
      <h1>{title}</h1>
      <p>Coming soon.</p>
      {user && (
        <p>
          {user.full_name} ({user.role}){' '}
          <button type="button" onClick={onLogout}>Log out</button>
        </p>
      )}
    </main>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(hasToken)

  // After a page refresh, use the saved token to get the user again.
  useEffect(() => {
    if (!hasToken()) return
    getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function handleLogout() {
    try {
      await logout()
    } catch {
      // the token is removed even if the server cannot be reached
    }
    setUser(null)
  }

  function protect(element, roles) {
    if (!user) return <Navigate to="/login" replace />
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
    return element
  }

  if (loading) return <p className="page">Loading...</p>

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={setUser} />}
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {PAGES.map(({ path, title, roles }) => (
        <Route
          key={path}
          path={path}
          element={protect(
            <Placeholder title={title} user={user} onLogout={handleLogout} />,
            roles,
          )}
        />
      ))}
      <Route path="*" element={<Placeholder title="Page not found" />} />
    </Routes>
  )
}