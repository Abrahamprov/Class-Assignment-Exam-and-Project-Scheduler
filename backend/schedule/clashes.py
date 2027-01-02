"""Clash checks for classes and exams."""

from django.db.models import Q
from django.utils import timezone

from schedule.models import ClassSession, Exam

END_NOT_AFTER_START = "End time must be after start time."


def validate_times(start_time, end_time):
    """Raise ValueError unless the class or exam ends after it starts."""
    if end_time <= start_time:
        raise ValueError(END_NOT_AFTER_START)


def times_overlap(new_start, new_end, old_start, old_end):
    """True if the two time ranges overlap. Back-to-back ranges do not."""
    return new_start < old_end and new_end > old_start


def find_class_clashes(*, room, instructor, section, day, start_time, end_time,
                       exclude_id=None, cross=True):
    """Return a list of clash messages. An empty list means no clash.

    When updating a class, pass its id as exclude_id so it is not
    compared with itself.
    """
    validate_times(start_time, end_time)

    same_day = ClassSession.objects.filter(day=day).filter(
        Q(room=room) | Q(instructor=instructor) | Q(section=section)
    )
    if exclude_id is not None:
        same_day = same_day.exclude(pk=exclude_id)

    messages = []
    for old in same_day.order_by("start_time", "pk"):
        if not times_overlap(start_time, end_time, old.start_time, old.end_time):
            continue
        when = f"{day} {old.start_time:%H:%M}-{old.end_time:%H:%M}"
        if old.room_id == room.pk:
            messages.append(f"Room {room.name} is already booked on {when}.")
        if old.instructor_id == instructor.pk:
            name = instructor.get_full_name() or instructor.username
            messages.append(f"{name} is already teaching on {when}.")
        if old.section_id == section.pk:
            messages.append(f"Section {section.name} already has a class on {when}.")

    # coming exams that use the same room on that weekday
    if cross:
        for old in Exam.objects.filter(room=room, date__gte=timezone.localdate()):
            if old.date.strftime("%a").upper() != day:
                continue
            if times_overlap(start_time, end_time, old.start_time, old.end_time):
                when = f"{old.date} {old.start_time:%H:%M}-{old.end_time:%H:%M}"
                messages.append(f"Room {room.name} has an exam on {when}.")
    return messages


def find_exam_clashes(*, room, section, date, start_time, end_time,
                      exclude_id=None, cross=True):
    """Like find_class_clashes, but by date, for the same room or section."""
    validate_times(start_time, end_time)

    same_date = Exam.objects.filter(date=date).filter(
        Q(room=room) | Q(section=section)
    )
    if exclude_id is not None:
        same_date = same_date.exclude(pk=exclude_id)

    messages = []
    for old in same_date.order_by("start_time", "pk"):
        if not times_overlap(start_time, end_time, old.start_time, old.end_time):
            continue
        when = f"{date} {old.start_time:%H:%M}-{old.end_time:%H:%M}"
        if old.room_id == room.pk:
            messages.append(f"Room {room.name} already has an exam on {when}.")
        if old.section_id == section.pk:
            messages.append(f"Section {section.name} already has an exam on {when}.")

    # weekly classes that use the same room on that weekday
    day = date.strftime("%a").upper()
    classes = ClassSession.objects.filter(day=day, room=room) if cross else []
    for old in classes:
        if times_overlap(start_time, end_time, old.start_time, old.end_time):
            when = f"{day} {old.start_time:%H:%M}-{old.end_time:%H:%M}"
            messages.append(f"Room {room.name} has a class on {when}.")
    return messages