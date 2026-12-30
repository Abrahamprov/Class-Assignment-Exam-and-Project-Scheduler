// Fake data, shaped like the reply from GET projects/
const sampleProjects = [
  {
    id: 1,
    course_title: 'Web Programming',
    title: 'Library website',
    deadline: '2027-01-02T17:00:00+03:00',
    tasks: [
      { id: 1, title: 'Design the home page', status: 'done' },
      { id: 2, title: 'Build the search box', status: 'doing' },
      { id: 3, title: 'Test on phones', status: 'todo' },
    ],
  },
  {
    id: 2,
    course_title: 'Database Systems',
    title: 'Clinic database',
    deadline: '2026-12-31T23:59:00+03:00',
    tasks: [],
  },
]

// The API sends short codes; these are the words we show
const statusLabels = {
  todo: 'To do',
  doing: 'Doing',
  done: 'Done',
}

export default function ProjectsPage() {
  return (
    <section>
      <h1>My projects</h1>
      {sampleProjects.map((project) => (
        <article key={project.id}>
          <h2>{project.title}</h2>
          <p>{project.course_title}</p>
          <p>Due: {project.deadline}</p>
          {project.tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul>
              {project.tasks.map((task) => (
                <li key={task.id}>
                  {task.title}: {statusLabels[task.status]}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </section>
  )
}