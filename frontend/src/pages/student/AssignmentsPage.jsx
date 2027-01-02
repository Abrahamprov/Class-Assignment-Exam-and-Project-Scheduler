import { useState } from 'react'
import { api } from '../../services/api'
import { useList } from '../../services/useList'
import './AssignmentsPage.css'

const ONE_DAY = 24 * 60 * 60 * 1000

function formatDeadline(deadline) {
  return new Date(deadline).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Nairobi',
  })
}

function getStatus(assignment) {
  if (assignment.done) return 'Done'
  const timeLeft = new Date(assignment.deadline) - new Date()
  if (timeLeft < 0) return 'Overdue'
  if (timeLeft <= ONE_DAY) return 'Due soon'
  return 'Not done'
}

export default function AssignmentsPage() {
  const { items: assignments, error, reload } = useList('assignments/')
  const [problem, setProblem] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  async function toggleDone(assignment) {
    try {
      await api(`assignments/${assignment.id}/status/`, {
        method: 'PATCH',
        body: { done: !assignment.done },
      })
      setProblem('')
      await reload()
    } catch (e) {
      setProblem(e.message)
    }
  }

  if (!assignments) {
    return (
      <section className="assignments assignments-page">
        <header className="page-intro">
          <span className="eyebrow">Coursework</span>
          <h1>My assignments</h1>
          <p>Keep track of your coursework and deadlines.</p>
        </header>
        {error ? <p role="alert">{error}</p> : <p className="workspace-empty-copy">Loading assignments…</p>}
      </section>
    )
  }

  const sortedAssignments = [...assignments].sort(
    (a, b) => new Date(a.deadline) - new Date(b.deadline)
  )
  const visibleAssignments = sortedAssignments.filter((assignment) => {
    const status = getStatus(assignment).toLowerCase()
    const matchesFilter = filter === 'all' || (filter === 'pending' && !assignment.done && status !== 'overdue') || (filter === 'completed' && assignment.done) || (filter === 'overdue' && status === 'overdue')
    return matchesFilter && `${assignment.title} ${assignment.course_title}`.toLowerCase().includes(query.toLowerCase())
  })

  return (
    <section className="assignments assignments-page">
      <header className="page-intro">
        <span className="eyebrow">Coursework</span>
        <h1>My assignments</h1>
        <p>Keep track of your coursework and deadlines.</p>
      </header>
      {(error || problem) && <p role="alert">{error || problem}</p>}
      <div className="assignment-controls"><div className="assignment-tabs" role="group" aria-label="Filter assignments">{[['all','All'],['pending','Pending'],['completed','Completed'],['overdue','Overdue']].map(([value,label])=><button key={value} className={filter===value?'selected':''} type="button" onClick={()=>setFilter(value)}>{label}</button>)}</div><input aria-label="Search assignments" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search assignments" /></div>
      {sortedAssignments.length === 0 && <div className="workspace-empty-state"><span className="workspace-empty-icon" aria-hidden="true">✓</span><h2>You’re all caught up</h2><p>You have no assignments right now.</p></div>}
      {sortedAssignments.length > 0 && visibleAssignments.length === 0 && <p className="workspace-empty-copy">No assignments match this view.</p>}
      <ul>
        {visibleAssignments.map((assignment) => {
          const status = getStatus(assignment)
          return (
            <li key={assignment.id}>
              <h2>{assignment.title}</h2>
              <p>{assignment.course_title}</p>
              <p>{assignment.description}</p>
              <p className="assignment-deadline">Due {formatDeadline(assignment.deadline)}</p>
              <p className={`assignment-status ${status.toLowerCase().replace(' ', '-')}`}>
                Status <strong>{status}</strong>
              </p>
              <button type="button" onClick={() => toggleDone(assignment)}>
                {assignment.done ? 'Mark as not done' : 'Mark as done'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
