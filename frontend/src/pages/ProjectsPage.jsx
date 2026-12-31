import { useState } from 'react'
import { api } from '../services/api'
import { useList } from '../services/useList'

export default function ProjectsPage({ user }) {
  const { items, error, reload } = useList('projects/')
  const [msg, setMsg] = useState('')
  const teacher = user.role === 'instructor'

  // Send a change to Django, then load the list again
  async function send(path, method, body) {
    try {
      await api(path, { method, body })
      setMsg('')
      reload()
      return true
    } catch (e) {
      setMsg(e.message)
      return false
    }
  }

  async function addTask(e, p) {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    const body = { project: p.id, title: f.get('title'), owner: f.get('owner') }
    if (await send('tasks/', 'POST', body)) form.reset()
  }

  return (
    <>
      <h1>Projects</h1>
      {(error || msg) && <p role="alert">{error || msg}</p>}
      {teacher && <NewProject send={send} />}
      {!items && !error && <p>Loading...</p>}
      {items?.length === 0 && <p>No projects yet.</p>}
      {items?.map((p) => (
        <section key={p.id}>
          <h2>{p.title}</h2>
          <p>{p.course_title}, due {new Date(p.deadline).toLocaleString()}</p>
          <p>Members: {p.member_list.map((m) => m.full_name).join(', ') || 'none'}</p>
          {teacher && (
            <button type="button" onClick={() => confirm('Delete this project?') && send(`projects/${p.id}/`, 'DELETE')}>
              Delete
            </button>
          )}
          <ul>
            {p.tasks.map((t) => (
              <li key={t.id}>
                {t.title} ({t.owner_name}){' '}
                <select aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => send(`tasks/${t.id}/`, 'PATCH', { status: e.target.value })}>
                  <option value="todo">To do</option>
                  <option value="doing">Doing</option>
                  <option value="done">Done</option>
                </select>
              </li>
            ))}
          </ul>
          {p.member_list.length > 0 && (
            <form onSubmit={(e) => addTask(e, p)}>
              <input name="title" placeholder="New task" required />{' '}
              <select name="owner" aria-label="Task owner">
                {p.member_list.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
              </select>{' '}
              <button>Add task</button>
            </form>
          )}
        </section>
      ))}
    </>
  )
}

function NewProject({ send }) {
  const { items: courses } = useList('courses/')
  const { items: students } = useList('users/?role=student')

  async function save(e) {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    const body = {
      course: f.get('course'),
      title: f.get('title'),
      deadline: new Date(f.get('deadline')).toISOString(),
      members: f.getAll('members'),
    }
    if (await send('projects/', 'POST', body)) form.reset()
  }

  return (
    <form className="form" onSubmit={save}>
      <label>Course
        <select name="course" required>
          {courses?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>
      <label>Title <input name="title" required /></label>
      <label>Deadline <input name="deadline" type="datetime-local" required /></label>
      <label>Members (hold Ctrl to pick several)
        <select name="members" multiple>
          {students?.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
        </select>
      </label>
      <button>Add project</button>
    </form>
  )
}
