# Class, Assignment, Exam and Project Scheduler: Final Project Report

- Institution: Arba Minch University
- Course: Software Engineering Tools and Practices
- Submitted to: Mr. Anteneh Tilahun
- Prepared by: Mihiret Argamo
- Project Team: 11 Members
- Version: 0.2 (draft)
- Date: December 31, 2026

> **Status:** Draft. Implementation status is based on the `main` branch at commit `ca4410c`. Test results and screenshots are not yet included.

## Abstract
Class timetables, exam dates, assignments and project deadlines are often announced through separate channels. This project develops a web-based, mobile-friendly scheduler that brings them into one place, with clash detection and in-app reminders, for a pilot in one department.

## Chapter 1: Introduction

### 1.1 Background
Students and staff manage classes, assignments, examinations and projects whose dates come from notice boards, chat groups, representatives and classroom announcements.

### 1.2 Problem Statement
The project proposal identifies these likely problems:
- Schedule information is scattered.
- Students miss or forget deadlines.
- Class, exam and room bookings can overlap and are hard to detect early.
- Schedule changes do not reach everyone quickly.

### 1.3 Objectives
**General:** develop a centralized system for planning and tracking academic activities.

**Specific:**
- Publish class and exam timetables and flag clashes.
- Track assignments and projects with deadlines and status.
- Send reminders and notifications.
- Give users a dashboard of upcoming activities.

### 1.4 Scope
Included: role-based login, class and exam scheduling, assignments, simple projects, dashboard, notifications and reminders.

Not included: automatic timetable generation, registrar integration, grading and file upload.

### 1.5 Significance
The system is intended to reduce missed deadlines, reveal clashes early and share changes quickly.

### 1.6 Methodology
The team follows an iterative (Agile) approach and works through GitHub branches and pull requests.

## Chapter 2: Literature Review and Related Systems
To be completed with checked sources.

## Chapter 3: System Analysis and Requirements

### 3.1 User Roles
Student, Instructor, Coordinator and Administrator.

### 3.2 Functional Requirements
The system is planned to support login with roles, timetable management with clash alerts, assignment and project tracking, a dashboard, and notifications. Detailed requirements are in the SRS in `docs/`.

### 3.3 Non-Functional Requirements
Secure password storage, server-side role checks, use on phones, acceptable page load time and database backup.

## Chapter 4: System Design

### 4.1 Architecture
A React frontend communicates with a Django REST Framework backend through a JSON API. The backend uses MySQL, or SQLite when no MySQL database is configured.

### 4.2 Data Model
Planned entities: User, Section, Course, Room, ClassSession, Exam, Assignment, AssignmentStatus, Project, Task and Notification.

### 4.3 API Design
The API is under `/api/` and uses token authentication.

## Chapter 5: System Implementation

### 5.1 Tools
Django 6.1.4, Django REST Framework 3.18.3, React, Vite, Git and GitHub.

### 5.2 Current Status
| Part | Status on `main` |
|---|---|
| Login, logout, current user and user list API | Implemented |
| User and section models with Django Admin | Implemented |
| Clash rule and reminder helper code | Present, not yet available through the API |
| Student and coordinator page components | Present, not yet connected to the application |
| Course, room, timetable, assignment, project and notification APIs | Not yet available |

### 5.3 GitHub Workflow and CI
Changes reach `main` through pull requests. GitHub Actions runs a Django system check and a frontend build. It does not yet run the automated tests or linting.

### 5.4 Deployment
A Dockerfile for the backend is present. No live deployment has been confirmed.

## Chapter 6: System Testing and Evaluation
Planned: unit, integration, system and user acceptance testing. Results and defects will be added from the testers' records.

## Chapter 7: Conclusion and Recommendations

### 7.1 Team Contributions
| Members | Role |
|---|---|
| Biniyam Abayneh, Abraham Beletew | Project leaders and analysts |
| Kaleb Tamene, Hemen Yemame | Interface designers and developers |
| Dagim Mathewos, Ezra Aynalem, Yabets Melese | Backend developers |
| Cherinet Meto, Azeb Abera | Database developers |
| Yonatan Zekariyas, Mihiret Argamo | Testers and documenters |

### 7.2 Recommendations
- Connect the frontend pages to the backend API.
- Complete the remaining APIs.
- Run tests and linting in CI.

### 7.3 Conclusion
To be completed after testing.

## References
1. Software Engineering Tools and Practices Mini Project instructions, 2019 E.C.
2. Project proposal, December 2026.
3. Software Requirements Specification, December 2026.

## Appendices
- Appendix A: [User Manual](user_manual.md)
- Appendix B: [Installation Guide](installation_guide.md)
