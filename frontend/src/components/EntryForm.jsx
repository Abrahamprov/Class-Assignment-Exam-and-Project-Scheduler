import { useState } from 'react'

// One form for both classes and exams. `fields` says which inputs to show.
export default function EntryForm({ title, fields, initial, onSave, onCancel }) {
  const [error, setError] = useState('')
  const [bad, setBad] = useState({})

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBad({})
    const form = event.target
    const values = Object.fromEntries(new FormData(form))
    if (values.end_time <= values.start_time) {
      setBad({ end_time: 'End time must be after start time.' })
      return
    }
    try {
      await onSave(values)
      setError('')
      form.reset()
    } catch (e) {
      // show a message under its own field, and the rest at the bottom
      const names = fields.map((f) => f.name)
      const mine = Object.entries(e.fields || {}).filter(([k]) => names.includes(k))
      setBad(Object.fromEntries(mine.map(([k, v]) => [k, [v].flat().join(' ')])))
      if (mine.length === 0) setError(e.message) // for example, a clash message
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
            ) : field.type === 'textarea' ? (
              <textarea name={field.name} defaultValue={value} rows={3} required={field.required !== false} />
            ) : (
              <input
                name={field.name}
                type={field.type}
                defaultValue={field.type === 'time' ? value.slice(0, 5) : value}
                required={field.required !== false}
              />
            )}
            {bad[field.name] && <span role="alert">{bad[field.name]}</span>}
          </label>
        )
      })}
      {error && <p role="alert">{error}</p>}
      <button type="submit">{initial ? 'Save changes' : 'Add'}</button>
      {initial && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  )
}
