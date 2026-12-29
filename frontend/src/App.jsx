import { Navigate, Route, Routes } from 'react-router'

const PAGES = [
  { path: '/login', title: 'Login' },
  { path: '/dashboard', title: 'Dashboard' },
  { path: '/timetable', title: 'Timetable' },
  { path: '/exams', title: 'Exams' },
  { path: '/assignments', title: 'Assignments' },
  { path: '/projects', title: 'Projects' },
  { path: '/notifications', title: 'Notifications' },
]

function Placeholder({ title }) {
  return (
    <main className="page">
      <h1>{title}</h1>
      <p>Coming soon.</p>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {PAGES.map(({ path, title }) => (
        <Route key={path} path={path} element={<Placeholder title={title} />} />
      ))}
      <Route path="*" element={<Placeholder title="Page not found" />} />
    </Routes>
  )
}