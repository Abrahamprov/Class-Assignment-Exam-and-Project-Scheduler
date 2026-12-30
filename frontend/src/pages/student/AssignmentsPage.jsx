import { useState } from 'react'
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
]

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

  return (
    <section>
      <h1>My assignments</h1>
      <ul>
        {assignments.map((assignment) => (
          <li key={assignment.id}>
            <h2>{assignment.title}</h2>
            <p>{assignment.course_title}</p>
            <p>{assignment.description}</p>
            <p>Due: {assignment.deadline}</p>
            <p>Status: {assignment.done ? 'Done' : 'Not done'}</p>
            <button type="button" onClick={() => toggleDone(assignment.id)}>
              {assignment.done ? 'Mark as not done' : 'Mark as done'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}