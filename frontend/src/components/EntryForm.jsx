import { useState } from 'react'

// One form for both classes and exams. `fields` says which inputs to show.
export default function EntryForm({ title, fields, initial, onSave, onCancel }) {
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    const form = event.target
    const values = Object.fromEntries(new FormData(form))
    if (values.end_time <= values.start_time) {
      setError('End time must be after start time.')
      return
    }
    try {
      await onSave(values)
      setError('')
      form.reset()
    } catch (e) {
      setError(e.message) // for example, a clash message
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>{initial ? `Edit ${title}` : `Add ${title}`}</h2>
      {fields.map((field) => {
        const value = initial ? String(initial[field.name]) : ''
        return (
          <label key={field.name}>
            {field.label}
            {field.options ? (
              <select name={field.name} defaultValue={value} required>
                <option value="">Choose</option>
                {field.options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
              </select>
            ) : (
              <input
                name={field.name}
                type={field.type}
                defaultValue={field.type === 'time' ? value.slice(0, 5) : value}
                required
              />
            )}
          </label>
        )
      })}
      {error && <p role="alert">{error}</p>}
      <button type="submit">{initial ? 'Save changes' : 'Add'}</button>
      {initial && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  )
}
