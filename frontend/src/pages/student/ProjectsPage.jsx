import { useState } from 'react'
import './ProjectsPage.css'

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

function getWarning(deadline) {
  const timeLeft = new Date(deadline) - new Date()
  if (timeLeft < 0) return 'Deadline passed'
  if (timeLeft <= ONE_DAY) return 'Due soon'
  return ''
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState(sampleProjects)

  function changeStatus(taskId, newStatus) {
    setProjects(
      projects.map((project) => ({
        ...project,
        tasks: project.tasks.map((task) =>
          task.id === taskId ? { ...task, status: newStatus } : task
        ),
      }))
    )
  }

  const sortedProjects = [...projects].sort(
    (a, b) => new Date(a.deadline) - new Date(b.deadline)
  )

  return (
    <section className="projects">
      <h1>My projects</h1>
      {sortedProjects.length === 0 && <p>You have no projects.</p>}
      {sortedProjects.map((project) => {
        const doneCount = project.tasks.filter((t) => t.status === 'done').length
        const warning = getWarning(project.deadline)
        return (
          <article key={project.id}>
            <h2>{project.title}</h2>
            <p>{project.course_title}</p>
            <p>Due: {formatDeadline(project.deadline)}</p>
            {warning && <p className="warning">{warning}</p>}
            {project.tasks.length === 0 ? (
              <p>No tasks yet.</p>
            ) : (
              <>
                <p>
                  {doneCount} of {project.tasks.length} tasks done
                </p>
                <ul>
                  {project.tasks.map((task) => (
                    <li key={task.id}>
                      <label>
                        <span>{task.title}</span>
                        <select
                          value={task.status}
                          onChange={(e) => changeStatus(task.id, e.target.value)}
                        >
                          {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </article>
        )
      })}
    </section>
  )
}