import { useState } from 'react'
import EntryForm from '../components/EntryForm'
import ScheduleTable from '../components/ScheduleTable'
import { api } from '../services/api'
import { useList } from '../services/useList'

const DAYS = {
  MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday',
  FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday',
}
const ORDER = Object.keys(DAYS)
const time = (row) => `${row.start_time.slice(0, 5)} to ${row.end_time.slice(0, 5)}`
const options = (items, text) => (items || []).map((item) => [item.id, item[text]])

// Coordinators get the form and the Edit and Delete buttons
function Schedule({ title, description, path, rows, error, reload, columns, fields, canEdit, name }) {
  const [editing, setEditing] = useState(null)
  const [problem, setProblem] = useState('')

  async function save(values) {
    await api(editing ? `${path}${editing.id}/` : path, {
      method: editing ? 'PUT' : 'POST',
      body: values,
    })
    setEditing(null)
    await reload()
  }

  async function remove(row) {
    if (!window.confirm(`Delete this ${name}?`)) return
    try {
      await api(`${path}${row.id}/`, { method: 'DELETE' })
      if (editing?.id === row.id) setEditing(null)
      await reload()
    } catch (e) {
      setProblem(e.message)
    }
  }

  return (
    <section className="schedule-editor-page">
      <header className="page-intro">
        <span className="eyebrow">{name === 'exam' ? 'Assessment schedule' : 'Academic schedule'}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      {(error || problem) && <p role="alert">{error || problem}</p>}
      {canEdit && (
        <EntryForm
          key={editing?.id ?? 'new'}
          title={name}
          fields={fields}
          initial={editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      <ScheduleTable
        columns={columns}
        rows={rows}
        onEdit={canEdit ? setEditing : undefined}
        onDelete={canEdit ? remove : undefined}
      />
    </section>
  )
}

// The choices for the drop-down lists. Only coordinators need them.
function useChoices() {
  const courses = useList('courses/').items
  const sections = useList('sections/').items
  const rooms = useList('rooms/').items
  return [
    { name: 'course', label: 'Course', options: options(courses, 'title') },
    { name: 'section', label: 'Section', options: (sections || []).map((s) => [s.id, `${s.department} · Year ${s.year} · ${s.name}`]) },
    { name: 'room', label: 'Room', options: options(rooms, 'name') },
  ]
}

const TIMES = [
  { name: 'start_time', label: 'Start time', type: 'time' },
  { name: 'end_time', label: 'End time', type: 'time' },
]

function ClassEditor(props) {
  const choices = useChoices()
  const instructors = useList('users/?role=instructor').items
  const fields = [
    ...choices,
    { name: 'instructor', label: 'Instructor', options: options(instructors, 'full_name') },
    { name: 'day', label: 'Day', options: Object.entries(DAYS) },
    ...TIMES,
  ]
  return <Schedule {...props} fields={fields} canEdit />
}

function ExamEditor(props) {
  const fields = [...useChoices(), { name: 'date', label: 'Date', type: 'date' }, ...TIMES]
  return <Schedule {...props} fields={fields} canEdit />
}

export function ClassesPage({ user }) {
  const list = useList('classes/')
  const [activeDay, setActiveDay] = useState(Object.keys(DAYS)[(new Date().getDay() + 6) % 7] || 'MON')
  const rows = list.items && [...list.items].sort(
    (a, b) => ORDER.indexOf(a.day) - ORDER.indexOf(b.day) || a.start_time.localeCompare(b.start_time),
  )
  const props = {
    title: 'Class timetable', name: 'class', path: 'classes/',
    description: user.role === 'coordinator'
      ? 'Create and maintain the weekly timetable for your sections.'
      : 'Review your recurring class times, instructors, and locations.',
    rows, error: list.error, reload: list.reload,
    columns: [
      ['Day', (r) => DAYS[r.day]], ['Time', time], ['Course', (r) => r.course_title],
      ['Section', (r) => r.section_name], ['Room', (r) => r.room_name],
      ['Instructor', (r) => r.instructor_name],
    ],
  }
  if (user.role === 'coordinator') return <ClassEditor {...props} />
  return <section className="weekly-schedule-page">
    <div className="page-intro"><span className="eyebrow">Academic schedule</span><h1>My schedule</h1><p>Your recurring class timetable by day.</p></div>
    {(list.error) && <p role="alert">{list.error}</p>}
    <div className="weekly-calendar">
      <div className="weekly-day-tabs">{ORDER.map((day) => <button key={day} className={day === activeDay ? 'weekly-day active' : 'weekly-day'} onClick={() => setActiveDay(day)}><span>{DAYS[day]}</span><small>{day}</small></button>)}</div>
      <div className="weekly-timeline">
        <div className="weekly-timeline-head"><div><span className="eyebrow">{DAYS[activeDay]}</span><h2>Classes and locations</h2></div><span className="schedule-count">{rows?.filter((r) => r.day === activeDay).length ?? '…'} classes</span></div>
        {!rows ? <p className="empty-copy">Loading your schedule…</p> : rows.filter((r) => r.day === activeDay).length === 0 ? <p className="empty-copy">No classes are scheduled for {DAYS[activeDay]}.</p> : <div className="real-timeline">{rows.filter((r) => r.day === activeDay).map((item) => <article className="real-timeline-row" key={item.id}><div className="real-time"><strong>{item.start_time.slice(0, 5)}</strong><small>{item.end_time.slice(0, 5)}</small></div><span className="real-timeline-marker"/><div className="real-class-card"><div><h3>{item.course_title}</h3><p>{item.instructor_name} · {item.section_name}</p></div><span className="room-badge">{item.room_name}</span></div></article>)}</div>}
      </div>
    </div>
  </section>
}

export function ExamsPage({ user }) {
  const list = useList('exams/')
  const props = {
    title: 'Exams', name: 'exam', path: 'exams/',
    description: user.role === 'coordinator'
      ? 'Create and maintain the examination schedule.'
      : 'Review your upcoming examination dates, times, and locations.',
    rows: list.items, error: list.error, reload: list.reload,
    columns: [
      ['Date', (r) => r.date], ['Time', time], ['Course', (r) => r.course_title],
      ['Section', (r) => r.section_name], ['Room', (r) => r.room_name],
    ],
  }
  return user.role === 'coordinator' ? <ExamEditor {...props} /> : <Schedule {...props} />
}
