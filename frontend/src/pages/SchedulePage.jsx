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
function Schedule({ title, path, rows, error, reload, columns, fields, canEdit, name }) {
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
    <section>
      <h1>{title}</h1>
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
    { name: 'section', label: 'Section', options: options(sections, 'name') },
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
  const rows = list.items && [...list.items].sort(
    (a, b) => ORDER.indexOf(a.day) - ORDER.indexOf(b.day) || a.start_time.localeCompare(b.start_time),
  )
  const props = {
    title: 'Class timetable', name: 'class', path: 'classes/',
    rows, error: list.error, reload: list.reload,
    columns: [
      ['Day', (r) => DAYS[r.day]], ['Time', time], ['Course', (r) => r.course_title],
      ['Section', (r) => r.section_name], ['Room', (r) => r.room_name],
      ['Instructor', (r) => r.instructor_name],
    ],
  }
  return user.role === 'coordinator' ? <ClassEditor {...props} /> : <Schedule {...props} />
}

export function ExamsPage({ user }) {
  const list = useList('exams/')
  const props = {
    title: 'Exams', name: 'exam', path: 'exams/',
    rows: list.items, error: list.error, reload: list.reload,
    columns: [
      ['Date', (r) => r.date], ['Time', time], ['Course', (r) => r.course_title],
      ['Section', (r) => r.section_name], ['Room', (r) => r.room_name],
    ],
  }
  return user.role === 'coordinator' ? <ExamEditor {...props} /> : <Schedule {...props} />
}
