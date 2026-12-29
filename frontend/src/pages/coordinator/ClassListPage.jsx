// frontend/src/pages/coordinator/ClassListPage.jsx
import { useState } from 'react'
import { sampleClasses } from './classSampleData'
import './ClassListPage.css'

const DAYS = {
  MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday',
  FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday',
}
const DAY_ORDER = Object.keys(DAYS)

// Monday first, then earliest start time
function byDayAndTime(a, b) {
  return DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day)
    || a.start_time.localeCompare(b.start_time)
}

export default function ClassListPage() {
  const [classes] = useState(sampleClasses)
  const sorted = [...classes].sort(byDayAndTime)

  return (
    <section className="class-list">
      <h1>Classes</h1>
      {sorted.length === 0 ? (
        <p>No classes are scheduled yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Day</th><th>Time</th><th>Course</th>
              <th>Section</th><th>Room</th><th>Instructor</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.id}>
                <td data-label="Day">{DAYS[item.day]}</td>
                {/* slice: the real API may send seconds */}
                <td data-label="Time">{item.start_time.slice(0, 5)} to {item.end_time.slice(0, 5)}</td>
                <td data-label="Course">{item.course_title}</td>
                <td data-label="Section">{item.section_name}</td>
                <td data-label="Room">{item.room_name}</td>
                <td data-label="Instructor">{item.instructor_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}