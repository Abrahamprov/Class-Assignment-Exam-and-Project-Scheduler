# Project context: Class, Assignment, Exam and Project Scheduler

Every team member gives this file to Claude. Change it only through a pull request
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
upcoming deadlines and in-app notifications.
Only if time is left: password reset, milestones, email/push, full calendar, search.
Not included: automatic timetable generation, registrar integration, grading, file upload.
Scope changes need the lecturer's written agreement.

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

## API contract (all under /api/, JSON, trailing slash)
Auth: DRF token. Header: `Authorization: Token <token>`.
Foreign keys are sent as ids. Read responses also include readable names:
course_title, section_name, room_name, instructor_name.
Dates: YYYY-MM-DD. Times: HH:MM. Date-times: ISO 8601, timezone Africa/Nairobi.
Lists are plain JSON arrays (no pagination).

| Method and path | Who | Purpose |
|---|---|---|
| POST auth/login/ {username, password} | anyone | returns {token, user:{id, username, full_name, role, section}} |
| POST auth/logout/ | logged in | end session |
| GET auth/me/ | logged in | current user (same user object) |
| GET users/?role=student | instructor, coordinator | id and full_name, for forms |
| GET courses/  sections/  rooms/ | logged in | lists for forms |
| GET classes/   exams/ | logged in | students get their section, instructors their classes/courses |
| POST, PUT, DELETE classes/ , exams/ (and {id}/) | coordinator | manage timetable |
| GET assignments/ | logged in | students: their section, each with `done` |
| POST, PUT, DELETE assignments/ (and {id}/) | instructor (own) | manage |
| PATCH assignments/{id}/status/ {done} | student | mark own status |
| GET projects/ | logged in | own projects, each with `tasks` |
| POST, PUT, DELETE projects/ (and {id}/) | instructor (own) | manage |
| POST tasks/ , PATCH tasks/{id}/ | project members, instructor | manage tasks |
| GET notifications/ | logged in | own notifications |
| PATCH notifications/{id}/ {is_read} | owner | mark read |
| GET dashboard/ | logged in | {classes_today, upcoming_exams, upcoming_assignments, unread_notifications (number)} |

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

## How to deliver work (Claude must follow this)
- Each member's work covers Day 1 to Day 4 (28 to 31 Dec 2026).
- At the start of a day, list its parts (Part 1, Part 2, ...). One part is one small piece.
- Give ONE part, then stop. A part has: the file path, the full code or text,
  a short explanation in simple language, how to test it, and a suggested commit
  (`git add` with the file names, then `git commit -m "..."`).
- End every part with: Reply "continue" for the next part.
- On "continue", give the next part. Do not move on while there is an error.
- The last part of a day gives the pull request title, description and push commands.
  Then say: Reply "continue" to start the next day.
- Open a pull request earlier when a teammate is waiting for the work.
- Start each day from an up-to-date main:
  `git checkout main`, `git pull`, `git checkout -b feature/<name>-day<number>`.
  If yesterday's pull request is not merged yet, say so before branching.
- Plain commit messages, with no Co-Authored-By or session lines.
- Ask for any existing file you need to see. Never guess its content.
- If a teammate's work is not ready, say what is missing and give a part that does not depend on it.
- In a new chat, the member attaches the files again and says "Start Day N, Part M".
