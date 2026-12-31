// frontend/src/pages/coordinator/ExamListPage.jsx
import { useState } from 'react'
import { sampleExams } from './examSampleData'
import './ClassListPage.css'

// Earliest date first, then earliest start time
function byDateAndTime(a, b) {
  return a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time)
}

export default function ExamListPage() {
  const [exams] = useState(sampleExams)
  const sorted = [...exams].sort(byDateAndTime)

  return (
    <section className="class-list">
      <h1>Exams</h1>
      {sorted.length === 0 ? (
        <p>No exams are scheduled yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Time</th><th>Course</th><th>Section</th><th>Room</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((exam) => (
              <tr key={exam.id}>
                <td data-label="Date">{exam.date}</td>
                <td data-label="Time">{exam.start_time.slice(0, 5)} to {exam.end_time.slice(0, 5)}</td>
                <td data-label="Course">{exam.course_title}</td>
                <td data-label="Section">{exam.section_name}</td>
                <td data-label="Room">{exam.room_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}