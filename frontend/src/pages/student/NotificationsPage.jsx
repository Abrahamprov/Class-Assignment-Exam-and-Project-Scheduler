import { useState } from 'react'
import './NotificationsPage.css'

// Fake data, shaped like the reply from GET notifications/
const sampleNotifications = [
  {
    id: 1,
    message: 'Assignment "Write use cases" is due 31 Dec at 23:59.',
    is_read: false,
    created_at: '2026-12-31T00:00:00+03:00',
  },
  {
    id: 2,
    message: 'Your Web Programming class was moved to a new room.',
    is_read: false,
    created_at: '2026-12-30T10:15:00+03:00',
  },
  {
    id: 3,
    message: 'A Database Systems exam was added.',
    is_read: true,
    created_at: '2026-12-29T14:30:00+03:00',
  },
]

function formatTime(time) {
  return new Date(time).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Nairobi',
  })
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(sampleNotifications)

  function markAsRead(id) {
    setNotifications(
      notifications.map((item) =>
        item.id === id ? { ...item, is_read: true } : item
      )
    )
  }

  const unreadCount = notifications.filter((item) => !item.is_read).length

  const sortedNotifications = [...notifications].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )

  return (
    <section className="notifications">
      <h1>Notifications</h1>
      <p>{unreadCount} unread</p>
      {sortedNotifications.length === 0 && <p>You have no notifications.</p>}
      <ul>
        {sortedNotifications.map((item) => (
          <li key={item.id} className={item.is_read ? 'read' : 'unread'}>
            <p>{item.message}</p>
            <small>{formatTime(item.created_at)}</small>
            {!item.is_read && (
              <button type="button" onClick={() => markAsRead(item.id)}>
                Mark as read
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}