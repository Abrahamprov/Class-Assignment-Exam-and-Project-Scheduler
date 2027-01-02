import { useList } from '../services/useList'
import { useEffect } from 'react'
import NotificationIcon from '../components/NotificationIcon'
import './DashboardPage.css'

const deadlineText = (value) => `${new Date(value).toLocaleString('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Nairobi',
})} EAT`
const dayName = (value) => new Date(value).toLocaleDateString('en-GB', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'Africa/Nairobi',
})
const timeText = (value) => value?.slice(0, 5) || ''
const WEEKDAY_NAMES = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday',
}

function Deadlines({ items, title, href, emptyMessage }) {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading">
        <h2>{title}</h2>
        {href && <a href={href}>View all <span aria-hidden="true">→</span></a>}
      </div>
      {items.length ? (
        <ul className="dashboard-upcoming-list">
          {items.map((item) => (
            <li className="dashboard-upcoming-item" key={item.id}>
              <span className="dashboard-date-tile">
                <strong>{new Date(item.deadline).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  timeZone: 'Africa/Nairobi',
                })}</strong>
                <small>{new Date(item.deadline).toLocaleDateString('en-GB', {
                  month: 'short',
                  timeZone: 'Africa/Nairobi',
                })}</small>
              </span>
              <span className="dashboard-upcoming-copy">
                <strong>{item.title}</strong>
                <small>{item.course_title} · Due {deadlineText(item.deadline)}</small>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="dashboard-empty-copy">{emptyMessage}</p>
      )}
    </section>
  )
}

export default function DashboardPage({ user }) {
  const { items: dashboard, error } = useList('dashboard/')
  const role = user?.role
  useEffect(() => { window.dispatchEvent(new Event('notes')) }, [dashboard])
  const isStudent = role === 'student'
  const name = user?.full_name?.split(' ')[0] || user?.username || 'there'
  const roleTitle = {
    student: 'Student dashboard',
    instructor: 'Instructor dashboard',
    coordinator: 'Coordinator dashboard',
  }[role] || 'Academic workspace'
  const intro = {
    student: 'Classes, examinations, and assignments you still need to complete.',
    instructor: 'Classes you teach today, upcoming examinations, and assignment deadlines.',
    coordinator: 'All classes scheduled today and upcoming examinations.',
  }[role] || 'Your academic schedule at a glance.'

  if (!dashboard && error) {
    return (
      <section className="dashboard-error" role="alert">
        <h1>Dashboard unavailable</h1>
        <p>{error}</p>
      </section>
    )
  }
  if (!dashboard) return <div className="dashboard-loading">Loading your academic overview…</div>

  const assignmentsTitle = isStudent ? 'Assignments to submit' : 'Upcoming assignment deadlines'
  const noExamsMessage = {
    student: 'No future examinations are scheduled for your section.',
    instructor: 'No future examinations are scheduled for the sections you teach.',
    coordinator: 'No future examinations are scheduled.',
  }[role] || 'No future examinations are scheduled.'
  const today = new Date()

  return (
    <div className="dashboard-page">
      <header className="dashboard-welcome">
        <div>
          <span className="dashboard-section-label">{roleTitle}</span>
          <h1>Welcome back, {name}</h1>
          {dashboard.my_section && <p><strong>Section:</strong> {dashboard.my_section}</p>}
          <p>{intro}</p>
        </div>
        <time
          className="dashboard-date"
          dateTime={today.toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' })}
        >
          <span>Today · East Africa Time</span>
          <strong>{dayName(today)}</strong>
        </time>
      </header>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel dashboard-schedule">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Classes today</h2>
              <p>Times are shown in 24-hour format (East Africa Time).</p>
            </div>
            <a href="#classes">View full timetable <span aria-hidden="true">→</span></a>
          </div>
          {dashboard.classes_today.length ? (
            <ol className="dashboard-class-list">
              {dashboard.classes_today.map((item) => (
                <li className="dashboard-class-item" key={item.id}>
                  <span className="dashboard-class-time">
                    {timeText(item.start_time)}–{timeText(item.end_time)}
                  </span>
                  <span className="dashboard-class-marker" aria-hidden="true" />
                  <span className="dashboard-class-copy">
                    <strong>{item.course_title}</strong>
                    <small>
                      {role === 'instructor'
                        ? `Section: ${item.section_name}`
                        : `Instructor: ${item.instructor_name} · Section: ${item.section_name}`}
                    </small>
                  </span>
                  <span className="dashboard-room">Room {item.room_name}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="dashboard-empty">
              <span aria-hidden="true">▦</span>
              <strong>No classes scheduled today</strong>
              {dashboard.next_class ? (
                <p>
                  Next class: {dashboard.next_class.course_title} ·{' '}
                  {WEEKDAY_NAMES[dashboard.next_class.day] || dashboard.next_class.day} at{' '}
                  {timeText(dashboard.next_class.start_time)} · Room {dashboard.next_class.room_name}
                </p>
              ) : (
                <p>No classes are scheduled for today or the next 7 days.</p>
              )}
            </div>
          )}
        </section>

        <div className="dashboard-side-column">
          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <h2>Upcoming examinations</h2>
              <a href="#exams">View exam timetable <span aria-hidden="true">→</span></a>
            </div>
            {dashboard.upcoming_exams.length ? (
              <ul className="dashboard-upcoming-list">
                {dashboard.upcoming_exams.map((exam) => (
                  <li className="dashboard-upcoming-item" key={exam.id}>
                    <span className="dashboard-date-tile">
                      <strong>{new Date(exam.date).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        timeZone: 'Africa/Nairobi',
                      })}</strong>
                      <small>{new Date(exam.date).toLocaleDateString('en-GB', {
                        month: 'short',
                        timeZone: 'Africa/Nairobi',
                      })}</small>
                    </span>
                    <span className="dashboard-upcoming-copy">
                      <strong>{exam.course_title}</strong>
                      <small>
                        {new Date(exam.date).toLocaleDateString('en-GB', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          timeZone: 'Africa/Nairobi',
                        })} · {timeText(exam.start_time)}–{timeText(exam.end_time)} · Room {exam.room_name}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dashboard-empty-copy">{noExamsMessage}</p>
            )}
          </section>

          {role !== 'coordinator' && (
            <Deadlines
              items={dashboard.upcoming_assignments}
              title={assignmentsTitle}
              href="#assignments"
              emptyMessage={isStudent
                ? 'You have no pending assignments with upcoming deadlines.'
                : 'No upcoming deadlines for assignments you created.'}
            />
          )}

          <a
            className="dashboard-notice-link"
            href="#notifications"
            aria-label={`Notifications, ${dashboard.unread_notifications} unread`}
          >
            <span className="dashboard-notice-icon"><NotificationIcon /></span>
            <span>
              <strong>Notifications</strong>
              <small>Unread notifications</small>
            </span>
            <b aria-hidden="true">{dashboard.unread_notifications}</b>
          </a>
        </div>
      </div>
    </div>
  )
}
