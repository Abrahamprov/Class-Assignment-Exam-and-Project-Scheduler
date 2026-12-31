# Coordinator User Manual: Class, Assignment, Exam and Project Scheduler

- Institution: Arba Minch University
- Prepared by: Mihiret Argamo
- Version: 0.1 (draft)
- Date: December 31, 2026

> **Status:** This manual describes planned coordinator features from the project requirements. The coordinator screens have not yet been verified. Exact steps and screenshots will be added after testing.

## 1. Introduction
The coordinator manages the class and exam timetables.

## 2. Accessing the System
1. Open a web browser and go to the address given by your department.
2. Enter your **username** and password. The administrator creates your account.
3. Log in. Log out when you finish.

## 3. Class Schedules
You can create, edit and delete class sessions.

Each class needs a course, section, instructor, room, day (Monday to Sunday), start time and end time. The end time must be after the start time.

## 4. Exam Schedules
You can create, edit and delete exams.

Each exam needs a course, section, room, date, start time and end time.

## 5. Clash Warnings
The system is planned to reject a booking that overlaps another one:
- **Classes:** same day and the same room, instructor or section.
- **Exams:** same date and the same room or section.

Example: if Room 101 has a class on Monday from 08:00 to 10:00, another class there from 09:00 to 11:00 is a clash. A class from 10:00 to 12:00 is allowed.

To fix a clash, read the message, change the time, room or other detail, and save again.

## 6. Notifications
When you create, change or delete a class or exam, the students of that section are to be notified.

## 7. Good Practices
- Check the section, room, day or date and time before saving.
- Delete only after confirming you selected the correct item.
- Keep your password private.

## 8. Troubleshooting
| Problem | What to do |
|---|---|
| You cannot log in | Contact the administrator |
| A course, section or room is missing | Ask the administrator to add it |
| A booking is rejected | Check the clash message and the start and end times |
| A feature does not respond | Refresh the page, then report it to the project team |
