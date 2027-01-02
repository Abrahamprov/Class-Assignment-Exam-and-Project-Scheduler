import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useList } from '../services/useList'

export default function NotificationsPage() {
  const { items, error, reload } = useList('notifications/')
  const [problem, setProblem] = useState('')
  useEffect(() => { window.dispatchEvent(new Event('notes')) }, [items])

  async function read(id) {
    try {
      await api(`notifications/${id}/`, { method: 'PATCH', body: { is_read: true } })
      setProblem('')
      reload()
    } catch (e) {
      setProblem(e.message)
    }
  }

  return (
    <div className="notifications-page">
      <header className="page-intro">
        <span className="eyebrow">Your updates</span>
        <h1>Notifications</h1>
        <p>Schedule changes and other updates for your account.</p>
      </header>
      {(error || problem) && <p role="alert">{error || problem}</p>}
      {!items && !error && <p className="workspace-empty-copy">Loading notifications…</p>}
      {items?.length === 0 && (
        <div className="workspace-empty-state">
          <span className="workspace-empty-icon" aria-hidden="true">✓</span>
          <h2>You’re all caught up</h2>
          <p>New schedule changes and account updates will appear here.</p>
        </div>
      )}
      {items?.length > 0 && (
        <ul className="notification-list">
          {items.map((n) => (
            <li className={`notification-row ${n.is_read ? 'is-read' : 'is-unread'}`} key={n.id}>
              <span className={`notification-dot ${n.is_read ? 'read' : ''}`} />
              <span className="notification-copy">
                {n.is_read ? n.message : <strong>{n.message}</strong>}
                <small>{new Date(n.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })} EAT</small>
              </span>
              {!n.is_read && <button type="button" onClick={() => read(n.id)}>Mark read</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
