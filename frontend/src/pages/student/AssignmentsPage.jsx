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
  return (
    <section>
      <h1>My assignments</h1>
      <ul>
        {sampleAssignments.map((assignment) => (
          <li key={assignment.id}>
            <h2>{assignment.title}</h2>
            <p>{assignment.course_title}</p>
            <p>{assignment.description}</p>
            <p>Due: {assignment.deadline}</p>
            <p>Status: {assignment.done ? 'Done' : 'Not done'}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}