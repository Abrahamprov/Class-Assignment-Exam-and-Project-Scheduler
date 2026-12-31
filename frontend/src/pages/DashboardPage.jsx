import { useList } from '../services/useList'

export default function DashboardPage() {
  const { items: d, error } = useList('dashboard/')

  if (error) return <p role="alert">{error}</p>
  if (!d) return <p>Loading...</p>

  const box = (title, list, text) => (
    <section>
      <h2>{title}</h2>
      {list.length === 0 ? <p>Nothing here.</p> : <ul>{list.map((x) => <li key={x.id}>{text(x)}</li>)}</ul>}
    </section>
  )

  return (
    <>
      <h1>Dashboard</h1>
      <p><a href="#notifications">{d.unread_notifications} unread notifications</a></p>
      {box('Classes today', d.classes_today, (c) => `${c.start_time.slice(0, 5)} ${c.course_title}, ${c.room_name}`)}
      {box('Upcoming exams', d.upcoming_exams, (e) => `${e.date} ${e.course_title}, ${e.room_name}`)}
      {box('Upcoming assignments', d.upcoming_assignments, (a) => `${a.title}, due ${new Date(a.deadline).toLocaleString()}`)}
    </>
  )
}
