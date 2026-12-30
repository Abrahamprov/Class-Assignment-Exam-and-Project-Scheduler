// frontend/src/pages/coordinator/classSampleData.js
// Sample data shaped like the API in PROJECT_CONTEXT.md. Removed on Day 4.
export const sampleClasses = [
  { id: 1, course: 1, course_title: 'Database Systems', section: 1, section_name: 'Section A',
    instructor: 11, instructor_name: 'Sample Instructor One', room: 1, room_name: 'Room 101',
    day: 'WED', start_time: '08:30', end_time: '10:30' },
  { id: 2, course: 2, course_title: 'Web Programming', section: 2, section_name: 'Section B',
    instructor: 12, instructor_name: 'Sample Instructor Two', room: 2, room_name: 'Lab 2',
    day: 'MON', start_time: '14:00', end_time: '16:00' },
  { id: 3, course: 3, course_title: 'Software Engineering', section: 1, section_name: 'Section A',
    instructor: 12, instructor_name: 'Sample Instructor Two', room: 1, room_name: 'Room 101',
    day: 'MON', start_time: '08:30', end_time: '10:30' },
]
export const sampleCourses = [
  { id: 1, code: 'C1', title: 'Database Systems' },
  { id: 2, code: 'C2', title: 'Web Programming' },
  { id: 3, code: 'C3', title: 'Software Engineering' },
]
export const sampleSections = [
  { id: 1, name: 'Section A' },
  { id: 2, name: 'Section B' },
]
export const sampleRooms = [
  { id: 1, name: 'Room 101' },
  { id: 2, name: 'Lab 2' },
]
// Same shape as GET users/?role=instructor
export const sampleInstructors = [
  { id: 11, full_name: 'Sample Instructor One' },
  { id: 12, full_name: 'Sample Instructor Two' },
]