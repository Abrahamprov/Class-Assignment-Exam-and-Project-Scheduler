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