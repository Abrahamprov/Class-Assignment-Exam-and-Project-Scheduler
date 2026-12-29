# Project context: Class, Assignment, Exam and Project Scheduler

Every team member follows this file. Change it only through a pull request
approved by a project leader, then tell the whole team.

## Project

- Web-based, mobile-friendly scheduler for Arba Minch University, piloted in one department.
- Team of 11. Core features done 31 Dec 2026, testing done 1 Jan, delivery 2 Jan 2027.
- Lecturer / client: Mr. Anteneh Tilahun.

## Stack

- Backend: Django + Django REST Framework, MySQL, django-cors-headers.
- Frontend: React (Vite), plain JavaScript. No TypeScript.
- One React app with role-based pages. Admin work happens in Django Admin.
- Git Bash on Windows is used for commands.

## Folders

    backend/    config/  accounts/  schedule/  tracking/  notifications/
    frontend/   src/components/  src/pages/  src/services/
    docs/  tests/  .github/workflows/

## Roles

student, instructor, coordinator, admin (field `role` on the custom User model).

## Scope

Must have: login with roles; class and exam scheduling with clash alerts;
assignments and simple projects with deadline and status; dashboard with
upcoming deadlines, in-app notifications and deadline reminders.
Only if time is left: password reset, milestones, email/push, full calendar, search.
Not included: automatic timetable generation, registrar integration, grading, file upload.
Scope changes need the lecturer's written agreement.
Requirements and their IDs (FR, NFR) are in the SRS, version 1.1, in docs/. If the SRS and
this file disagree, stop and tell a project leader.

## Data model (field names are fixed)

- accounts.User (AbstractUser): role, section (FK Section, nullable, students only)
- schedule.Section: name, department, year
- schedule.Course: code, title
- schedule.Room: name, capacity
- schedule.ClassSession: course, section, instructor (FK User), room, day (MON..SUN), start_time, end_time
- schedule.Exam: course, section, room, date, start_time, end_time
- tracking.Assignment: course, section, created_by, title, description, deadline
- tracking.AssignmentStatus: assignment, student, done (unique per assignment + student)
- tracking.Project: course, title, deadline, created_by, members (many-to-many User)
- tracking.Task: project, owner, title, status (todo, doing, done)
- notifications.Notification: user, message, is_read, created_at

## Clash rule

Two classes clash if same day AND new_start < old_end AND new_end > old_start
AND same room, instructor or section.
Exams: same test using date, for the same room or section.
A clash is rejected with HTTP 400 and {"clash": ["message saying what clashes"]}.

## Other rules

- A class or exam must end after it starts.
- When a class or exam is created, changed or deleted, the backend creates a Notification
  for each student of that section.
- Reminders: when a student calls GET dashboard/ or GET notifications/, the backend first creates
  any missing Notification for their exams, assignments (not done) and projects due within
  24 hours. The message has the title and due time; never create the same message twice for a user.
  No scheduled job and no model change.

## API contract (all under /api/, JSON, trailing slash)

Auth: DRF token. Header: `Authorization: Token <token>`.
Foreign keys are sent as ids. Read responses also include readable names:
course_title, section_name, room_name, instructor_name.
Dates: YYYY-MM-DD. Times: HH:MM. Date-times: ISO 8601, timezone Africa/Nairobi.
Lists are plain JSON arrays (no pagination).

| Method and path                                 | Who                         | Purpose                                                                              |
| ----------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------ |
| POST auth/login/ {username, password}           | anyone                      | returns {token, user:{id, username, full_name, role, section}}                       |
| POST auth/logout/                               | logged in                   | end session                                                                          |
| GET auth/me/                                    | logged in                   | current user (same user object)                                                      |
| GET users/?role=student or instructor           | instructor, coordinator     | id and full_name, for forms                                                          |
| GET courses/ sections/ rooms/                   | logged in                   | lists for forms                                                                      |
| GET classes/ exams/                             | logged in                   | students get their section, instructors their classes/courses                        |
| POST, PUT, DELETE classes/ , exams/ (and {id}/) | coordinator                 | manage timetable                                                                     |
| GET assignments/                                | logged in                   | students: their section, each with `done`                                            |
| POST, PUT, DELETE assignments/ (and {id}/)      | instructor (own)            | manage                                                                               |
| PATCH assignments/{id}/status/ {done}           | student                     | mark own status                                                                      |
| GET projects/                                   | logged in                   | own projects, each with `tasks`                                                      |
| POST, PUT, DELETE projects/ (and {id}/)         | instructor (own)            | manage                                                                               |
| POST tasks/ , PATCH tasks/{id}/                 | project members, instructor | manage tasks                                                                         |
| GET notifications/                              | logged in                   | own notifications                                                                    |
| PATCH notifications/{id}/ {is_read}             | owner                       | mark read                                                                            |
| GET dashboard/                                  | logged in                   | {classes_today, upcoming_exams, upcoming_assignments, unread_notifications (number)} |

Admin creates users, courses, sections and rooms in Django Admin.
The backend checks the role on every request.

## Local setup

- Backend: `cd backend`, `python -m venv venv`, `source venv/Scripts/activate`,
  `pip install -r requirements.txt`.
- Frontend: `cd frontend`, `npm install`, `npm run dev` (http://localhost:5173).
- API address: http://127.0.0.1:8000/api/
- Secrets go in `.env`, never in Git. `.env.example` lists the names.
- settings.py uses MySQL (8.4 or newer) when `DB_NAME` is set in `.env`, otherwise SQLite,
  so CI and members without MySQL can still run the project.
- Do not run `migrate` before the custom User model is on `main`.

## Teamwork rules

- Branch per task: feature/<name>. Pull request the same day. Never push to main.
- Pull `main` before starting work each day.
- Edit only your own area. Ask the owner before changing someone else's files.
- Only the model owners create migrations for their apps.
- Cherinet creates the four Django apps; nobody else runs `startapp`.
- config/settings.py and config/urls.py belong to Dagim after the first model pull request.
- New Python package: update backend/requirements.txt in the same pull request.
- Daily report: done, next, blocked.

# Handover: login and permissions (Dagim to Yabets)

Date: 29 Dec 2026
Branch: <branch name>

## Done

- <what works, and how you tested it>

## Not finished

- <what is missing or broken, with any error message>

## Files touched

- <file paths>

## Requirements to meet (SRS 1.1)

- FR-01: POST auth/login/ returns token and user; POST auth/logout/; GET auth/me/.
- Failed login returns 400 with the same message for a wrong password or unknown username.
- Disabled users cannot log in. A token is refused after logout.
- FR-02: the server checks role and ownership: 401 no valid token,
  403 role not allowed, 404 record outside the user's scope.

## To confirm

- Who writes GET users/?role= ?
- Do config/settings.py and config/urls.py stay with Dagim or move to Yabets?
