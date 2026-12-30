import { useState } from 'react'
import './AssignmentsPage.css'

// Fake data, shaped like the reply from GET assignments/
const sampleAssignments = [
  {
    id: 1,
    course_title: 'Requirements Engineering',
    title: 'Write use cases',
    description: 'Write the use cases for login.',
    deadline: '2026-12-31T23:59:00+03:00',
    done: false,
  },
  {
    id: 2,
    course_title: 'Database Systems',
    title: 'Design the ER diagram',
    description: 'Draw the tables and how they connect.',
    deadline: '2027-01-02T17:00:00+03:00',
    done: true,
  },
  {
    id: 3,
    course_title: 'Web Programming',
    title: 'Build a login form',
    description: 'Make a form with a username and password.',
    deadline: '2026-12-28T17:00:00+03:00',
    done: false,
  },
]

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
  const [assignments, setAssignments] = useState(sampleAssignments)

  function toggleDone(id) {
    setAssignments(
      assignments.map((assignment) =>
        assignment.id === id
          ? { ...assignment, done: !assignment.done }
          : assignment
      )
    )
  }

  const sortedAssignments = [...assignments].sort(
    (a, b) => new Date(a.deadline) - new Date(b.deadline)
  )

  return (
    <section className="assignments">
      <h1>My assignments</h1>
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
              <button type="button" onClick={() => toggleDone(assignment.id)}>
                {assignment.done ? 'Mark as not done' : 'Mark as done'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}