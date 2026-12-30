"""Sample data for demos and testing. No passwords are stored here."""

SECTIONS = [
    {"name": "A", "department": "Software Engineering", "year": 3},
    {"name": "B", "department": "Software Engineering", "year": 3},
]

COURSES = [
    {"code": "SAMPLE101", "title": "Software Engineering Tools and Practices"},
    {"code": "SAMPLE102", "title": "Database Systems"},
    {"code": "SAMPLE103", "title": "Requirements Engineering"},
]

ROOMS = [
    {"name": "Room 101", "capacity": 50},
    {"name": "Room 102", "capacity": 50},
    {"name": "Lab 1", "capacity": 30},
]


def user(username, first_name, last_name, role, section=None):
    return {
        "username": username,
        "first_name": first_name,
        "last_name": last_name,
        "role": role,
        "section": section,  # section name, students only
    }


USERS = [
    user("admin1", "Sample", "Admin", "admin"),
    user("coordinator1", "Sample", "Coordinator", "coordinator"),
    user("instructor1", "First", "Instructor", "instructor"),
    user("instructor2", "Second", "Instructor", "instructor"),
    user("student1", "First", "Student", "student", "A"),
    user("student2", "Second", "Student", "student", "A"),
    user("student3", "Third", "Student", "student", "B"),
    user("student4", "Fourth", "Student", "student", "B"),
]


def class_session(day, start, end, course, section, instructor, room):
    return {
        "day": day,
        "start_time": start,
        "end_time": end,
        "course": course,  # course code
        "section": section,  # section name
        "instructor": instructor,  # username
        "room": room,  # room name
    }


CLASSES = [
    class_session("MON", "08:30", "10:30", "SAMPLE101", "A", "instructor1", "Room 101"),
    class_session("MON", "08:30", "10:30", "SAMPLE102", "B", "instructor2", "Room 102"),
    class_session("MON", "10:30", "12:30", "SAMPLE102", "A", "instructor2", "Room 101"),
    class_session("TUE", "08:30", "10:30", "SAMPLE101", "B", "instructor1", "Room 102"),
    class_session("WED", "14:00", "16:00", "SAMPLE103", "A", "instructor1", "Lab 1"),
    class_session("THU", "14:00", "16:00", "SAMPLE103", "B", "instructor2", "Lab 1"),
    class_session("FRI", "08:30", "10:30", "SAMPLE102", "B", "instructor2", "Room 102"),
    class_session("SAT", "08:30", "10:30", "SAMPLE101", "A", "instructor1", "Room 101"),
]


def exam(in_days, start, end, course, section, room):
    return {
        "in_days": in_days,  # the command turns this into a date
        "start_time": start,
        "end_time": end,
        "course": course,
        "section": section,
        "room": room,
    }


EXAMS = [
    exam(1, "09:00", "11:00", "SAMPLE101", "A", "Room 101"),
    exam(1, "09:00", "11:00", "SAMPLE102", "B", "Room 102"),
    exam(5, "09:00", "11:00", "SAMPLE103", "A", "Lab 1"),
    exam(6, "09:00", "11:00", "SAMPLE103", "B", "Lab 1"),
]

def assignment(title, course, section, created_by, due_in_hours):
    return {
        "title": title,
        "description": "Sample assignment for testing.",
        "course": course,
        "section": section,
        "created_by": created_by,
        "due_in_hours": due_in_hours,  # the command turns this into a deadline
    }


ASSIGNMENTS = [
    assignment("Git exercise", "SAMPLE101", "A", "instructor1", 20),
    assignment("ERD exercise", "SAMPLE102", "A", "instructor2", 96),
    assignment("SQL exercise", "SAMPLE102", "B", "instructor2", 20),
    assignment("Use case exercise", "SAMPLE103", "B", "instructor2", 120),
]

ASSIGNMENT_STATUSES = [
    {"assignment": "Git exercise", "student": "student1", "done": True},
    {"assignment": "SQL exercise", "student": "student3", "done": False},
]


def project(title, course, created_by, members, due_in_hours):
    return {
        "title": title,
        "course": course,
        "created_by": created_by,
        "members": members,
        "due_in_hours": due_in_hours,
    }


PROJECTS = [
    project("Library system", "SAMPLE101", "instructor1", ["student1", "student2"], 22),
    project("Clinic database", "SAMPLE102", "instructor2", ["student3", "student4"], 168),
]

TASKS = [
    {"project": "Library system", "title": "Write requirements", "owner": "student1", "status": "done"},
    {"project": "Library system", "title": "Design screens", "owner": "student2", "status": "doing"},
    {"project": "Clinic database", "title": "Draw the ERD", "owner": "student3", "status": "doing"},
    {"project": "Clinic database", "title": "Create tables", "owner": "student4", "status": "todo"},
]

def notification(user, message, is_read=False):
    return {"user": user, "message": message, "is_read": is_read}


NOTIFICATIONS = [
    notification("student1", "Class added: SAMPLE101, MON 08:30, Room 101."),
    notification("student2", "Class added: SAMPLE101, MON 08:30, Room 101.", is_read=True),
    notification("student3", "Exam added: SAMPLE103, Lab 1, 09:00."),
    notification("student4", "Exam added: SAMPLE103, Lab 1, 09:00."),
]