import { useState } from 'react'
import EntryForm from '../components/EntryForm'
import ScheduleTable from '../components/ScheduleTable'
import { api } from '../services/api'
import { useList } from '../services/useList'

const options = (items, label) => (items || []).map((item) => [item.id, label(item)])
const formatDeadline = (value) => new Date(value).toLocaleString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi',
})
const inputDeadline = (value) => new Date(value).toLocaleString('sv-SE', { timeZone: 'Africa/Nairobi' }).replace(' ', 'T').slice(0, 16)

export default function InstructorAssignmentsPage() {
  const { items, error, reload } = useList('assignments/')
  const courses = useList('courses/')
  const sections = useList('sections/')
  const [editing, setEditing] = useState(null)
  const [problem, setProblem] = useState('')

  const fields = [
    { name: 'course', label: 'Course', options: options(courses.items, (course) => `${course.code} · ${course.title}`) },
    { name: 'section', label: 'Section', options: options(sections.items, (section) => `${section.name} · Year ${section.year}`) },
    { name: 'title', label: 'Assignment title', type: 'text' },
    { name: 'description', label: 'Instructions', type: 'textarea', required: false },
    { name: 'deadline', label: 'Deadline · East Africa Time', type: 'datetime-local' },
  ]

  async function save(values) {
    const body = { ...values, deadline: new Date(`${values.deadline}:00+03:00`).toISOString() }
    await api(editing ? `assignments/${editing.id}/` : 'assignments/', {
      method: editing ? 'PUT' : 'POST', body,
    })
    setEditing(null)
    setProblem('')
    await reload()
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return
    try {
      await api(`assignments/${item.id}/`, { method: 'DELETE' })
      if (editing?.id === item.id) setEditing(null)
      setProblem('')
      await reload()
    } catch (e) {
      setProblem(e.message)
    }
  }

  const rows = items?.map((item) => ({ ...item, deadline_display: formatDeadline(item.deadline) }))
  const initial = editing ? { ...editing, deadline: inputDeadline(editing.deadline) } : null
  return <section className="instructor-assignments">
    <div className="page-intro"><span className="eyebrow">Coursework</span><h1>Assignments</h1><p>Create and manage coursework for the sections you teach.</p></div>
    {(error || problem || courses.error || sections.error) && <p role="alert">{error || problem || courses.error || sections.error}</p>}
    <EntryForm key={editing?.id ?? 'new'} title="assignment" fields={fields} initial={initial} onSave={save} onCancel={() => setEditing(null)} />
    <div className="data-panel assignment-table-panel"><div className="data-panel-title"><h2>Your assignments</h2><span className="schedule-count">{items?.length ?? '…'} total</span></div>
      {rows?.length > 0 && <ScheduleTable columns={[
        ['Assignment', (row) => row.title],
        ['Course', (row) => row.course_title],
        ['Section', (row) => row.section_name],
        ['Deadline (EAT)', (row) => row.deadline_display],
      ]} rows={rows} onEdit={setEditing} onDelete={remove} />}
      {!rows && !error && <p className="workspace-empty-copy">Loading assignments…</p>}
      {rows?.length === 0 && <p className="workspace-empty-copy">You haven’t posted any assignments yet.</p>}
    </div>
  </section>
}
