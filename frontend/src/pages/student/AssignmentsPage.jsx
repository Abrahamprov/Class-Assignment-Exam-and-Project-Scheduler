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

  if (!assignments) return <p>{error || 'Loading...'}</p>

  const sortedAssignments = [...assignments].sort(
    (a, b) => new Date(a.deadline) - new Date(b.deadline)
  )

  return (
    <section className="assignments">
      <h1>My assignments</h1>
      {(error || problem) && <p role="alert">{error || problem}</p>}
      {sortedAssignments.length === 0 && <p>You have no assignments.</p>}
      <ul>
        {sortedAssignments.map((assignment) => {
          const status = getStatus(assignment)
          return (
            <li key={assignment.id}>
              <h2>{assignment.title}</h2>
              <p>{assignment.course_title}</p>
              <p>{assignment.description}</p>
              <p>Due: {formatDeadline(assignment.deadline)}</p>
              <p className={status.toLowerCase().replace(' ', '-')}>
                Status: {status}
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