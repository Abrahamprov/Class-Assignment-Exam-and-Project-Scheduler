# Administrator Manual: Class, Assignment, Exam and Project Scheduler

- Institution: Arba Minch University
- Prepared by: Mihiret Argamo
- Version: 0.1 (draft)
- Date: December 31, 2026

> **Status:** Based on the `main` branch at commit `b64ff51`. User and section management exist in the code. Course and room management are planned and not yet available. Screenshots will be added after testing.

## 1. Introduction
The administrator keeps the basic information the scheduler needs. This manual is for authorized administrators.

## 2. Responsibilities
- Manage user accounts and roles.
- Manage sections.
- Manage courses and rooms (planned).
- Keep the information accurate and secure.

## 3. Logging In
Administration is done in Django Admin.

1. Open the admin address. On a local computer it is `http://127.0.0.1:8000/admin/`.
2. Enter your administrator username and password.
3. Log in. Log out when you finish.

## 4. User Accounts

### 4.1 Roles
| Role | Purpose |
|---|---|
| Student | Views schedules and tracks own work |
| Instructor | Manages own assignments and projects |
| Coordinator | Manages class and exam timetables |
| Admin | Manages users and basic information |

### 4.2 Add a user
1. Select **Users**, then **Add user**.
2. Enter the username and password.
3. Choose the role. For a student, also choose the section.
4. Save.

### 4.3 Edit or disable a user
1. Select **Users** and open the account.
2. Change the details.
3. To disable the account, clear **Active**.
4. Save.

## 5. Sections
1. Select **Sections**, then **Add section**.
2. Enter the name, department and year.
3. Save.

Create sections before adding students to them.

## 6. Courses and Rooms (planned)
- **Course:** code and title.
- **Room:** name and capacity.

Steps will be added when these are available in Django Admin.

## 7. Security and Good Practices
- Do not share administrator accounts.
- Use strong passwords.
- Give each user only the role they need.
- Never expose passwords, secret keys or `.env` files.
- Report suspicious activity to the technical team.

## 8. Troubleshooting
| Problem | What to do |
|---|---|
| You cannot log in to Django Admin | Check the username and password, and ask the technical team to check that the account has staff access |
| A student sees no section information | Check the student's section |
| Courses or Rooms are not listed | They are not yet available |
| A section cannot be deleted | Move its students to another section first |

## 9. Conclusion
Accurate users, sections, courses and rooms are needed for the scheduler to work correctly.
