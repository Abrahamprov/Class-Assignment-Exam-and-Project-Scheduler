import { useState } from 'react'
import { api } from '../services/api'
import { useList } from '../services/useList'

export default function ProjectsPage({ user }) {
  const { items, error, reload } = useList('projects/')
  const [msg, setMsg] = useState('')
  const [editing, setEditing] = useState(null)
  const teacher = user.role === 'instructor'

  // Send a change to Django, then load the list again
  async function send(path, method, body) {
    try {
      await api(path, { method, body })
      setMsg('')
      await reload()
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

  const updateProject = async (e) => {
    e.preventDefault()
    const form = e.target
    const f = new FormData(form)
    const date = f.get('deadline')
    const body = {
      course: f.get('course'), title: f.get('title'),
      deadline: new Date(`${date}:00+03:00`).toISOString(), members: f.getAll('members'),
    }
    if (await send(editing ? `projects/${editing.id}/` : 'projects/', editing ? 'PUT' : 'POST', body)) {
      setEditing(null)
      form.reset()
    }
  }

  return (
    <div className="projects-page">
      <header className="page-intro">
        <span className="eyebrow">Coursework</span>
        <h1>Projects</h1>
        <p>Manage group projects, members, and task progress.</p>
      </header>
      {(error || msg) && <p role="alert">{error || msg}</p>}
      {teacher && <NewProject key={editing?.id ?? 'new'} send={send} onSave={updateProject} initial={editing} onCancel={() => setEditing(null)} />}
      {!items && !error && <p className="workspace-empty-copy">Loading projects…</p>}
      {items?.length === 0 && (
        <div className="workspace-empty-state">
          <span className="workspace-empty-icon" aria-hidden="true">P</span>
          <h2>No projects yet</h2>
          <p>Projects for your courses will appear here.</p>
        </div>
      )}
      <div className="projects-grid">
        {items?.map((p) => (
          <article className="project-card" key={p.id}>
            <header className="project-card-heading">
              <span className="project-kicker">Course project</span>
              <h2>{p.title}</h2>
              <p>{p.course_title} <span aria-hidden="true">·</span> Due {new Date(p.deadline).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })} EAT</p>
            </header>
            <div className="project-members">
              <span>Project members</span>
              <p>{p.member_list.map((m) => m.full_name).join(', ') || 'No members assigned'}</p>
            </div>
            {teacher && (
              <div className="project-actions">
                <button type="button" onClick={() => setEditing(p)}>Edit project</button>
                <button type="button" onClick={() => confirm('Delete this project?') && send(`projects/${p.id}/`, 'DELETE')}>Delete project</button>
              </div>
            )}
            <div className="project-tasks-heading">
              <h3>Tasks</h3>
              <span>{p.tasks.length}</span>
            </div>
            {p.tasks.length > 0 ? (
              <ul className="project-task-list">
                {p.tasks.map((t) => (
                  <li key={t.id}>
                    <span className="project-task-main"><strong>{t.title}</strong><small>{t.owner_name}</small></span>
                    <select aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => send(`tasks/${t.id}/`, 'PATCH', { status: e.target.value })}>
                      <option value="todo">To do</option>
                      <option value="doing">Doing</option>
                      <option value="done">Done</option>
                    </select>
                  </li>
                ))}
              </ul>
            ) : <p className="project-no-tasks">No tasks have been added to this project.</p>}
            {p.member_list.length > 0 && (
              <form className="project-task-form" onSubmit={(e) => addTask(e, p)}>
                <input name="title" placeholder="New task" aria-label="New task title" required />
                <select name="owner" aria-label="Task owner">
                  {p.member_list.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
                </select>
                <button type="submit">Add task</button>
              </form>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}

function NewProject({ send, onSave, initial, onCancel }) {
  const { items: courses } = useList('courses/')
  const { items: students } = useList('users/?role=student')

  async function save(e) {
    e.preventDefault()
    if (initial) {
      await onSave(e)
      return
    }
    const form = e.target
    const f = new FormData(form)
    const body = {
      course: f.get('course'),
      title: f.get('title'),
      deadline: new Date(`${f.get('deadline')}:00+03:00`).toISOString(),
      members: f.getAll('members'),
    }
    if (await send('projects/', 'POST', body)) form.reset()
  }

  return (
    <form className="form" onSubmit={save}>
      <h2>{initial ? 'Edit project' : 'Create a project'}</h2>
      <label>Course
        <select name="course" required defaultValue={initial?.course || ''}>
          <option value="" disabled>Select a course</option>
          {courses?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>
      <label>Title <input name="title" defaultValue={initial?.title || ''} required /></label>
      <label>Deadline · East Africa Time <input name="deadline" type="datetime-local" defaultValue={initial ? new Date(initial.deadline).toLocaleString('sv-SE', { timeZone: 'Africa/Nairobi' }).replace(' ', 'T').slice(0, 16) : ''} required /></label>
      <label>Project members
        <select name="members" multiple defaultValue={(initial?.members || []).map(String)}>
          {students?.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
        </select>
      </label>
      <div className="project-form-actions"><button type="submit">{initial ? 'Save project' : 'Create project'}</button>{initial && <button type="button" onClick={onCancel}>Cancel</button>}</div>
    </form>
  )
}
