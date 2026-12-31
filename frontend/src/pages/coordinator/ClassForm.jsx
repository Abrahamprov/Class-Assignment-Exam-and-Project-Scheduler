// frontend/src/pages/coordinator/ClassForm.jsx
import { useState } from 'react'
import { sampleCourses, sampleSections, sampleRooms, sampleInstructors } from './classSampleData'

const EMPTY = {
  course: '', section: '', instructor: '', room: '',
  day: 'MON', start_time: '', end_time: '',
}

export default function ClassForm({ days, initial, onSave, onCancel }) {
  const [values, setValues] = useState(initial || EMPTY)
  const [error, setError] = useState('')

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  function submit(event) {
    event.preventDefault()
    if (values.end_time <= values.start_time) {
      setError('End time must be after start time.')
      return
    }
    setError('')
    onSave({
      ...values,
      course: Number(values.course),
      section: Number(values.section),
      instructor: Number(values.instructor),
      room: Number(values.room),
    })
    setValues(EMPTY)
  }

  function select(name, label, options, textKey) {
    return (
      <label>
        {label}
        <select name={name} value={values[name]} onChange={change} required>
          <option value="">Choose</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o[textKey]}</option>)}
        </select>
      </label>
    )
  }

  return (
    <form className="class-form" onSubmit={submit}>
      <h2>{initial ? 'Edit class' : 'Add a class'}</h2>
      {select('course', 'Course', sampleCourses, 'title')}
      {select('section', 'Section', sampleSections, 'name')}
      {select('instructor', 'Instructor', sampleInstructors, 'full_name')}
      {select('room', 'Room', sampleRooms, 'name')}
      <label>
        Day
        <select name="day" value={values.day} onChange={change}>
          {Object.entries(days).map(([code, text]) => <option key={code} value={code}>{text}</option>)}
        </select>
      </label>
      <label>
        Start time
        <input type="time" name="start_time" value={values.start_time} onChange={change} required />
      </label>
      <label>
        End time
        <input type="time" name="end_time" value={values.end_time} onChange={change} required />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit">{initial ? 'Save changes' : 'Add class'}</button>
      {initial && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  )
}