import { api } from '../services/api'
import { useList } from '../services/useList'

export default function NotificationsPage() {
  const { items, error, reload } = useList('notifications/')

  async function read(id) {
    try {
      await api(`notifications/${id}/`, { method: 'PATCH', body: { is_read: true } })
      reload()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <>
      <h1>Notifications</h1>
      {error && <p role="alert">{error}</p>}
      {!items && !error && <p>Loading...</p>}
      {items?.length === 0 && <p>No notifications.</p>}
      <ul>
        {items?.map((n) => (
          <li key={n.id}>
            {n.is_read ? n.message : <strong>{n.message}</strong>}{' '}
            {!n.is_read && <button type="button" onClick={() => read(n.id)}>Mark read</button>}
          </li>
        ))}
      </ul>
    </>
  )
}
