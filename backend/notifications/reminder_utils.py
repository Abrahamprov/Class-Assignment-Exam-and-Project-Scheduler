from datetime import timedelta
from zoneinfo import ZoneInfo

EAT = ZoneInfo("Africa/Nairobi")


def is_due_soon(due, now):
    """True if due is in the future and at most 24 hours away."""
    return now < due <= now + timedelta(hours=24)


def reminder_key(kind, item_id, due):
    """The fixed start of a message: same item and due time, same key."""
    when = due.astimezone(EAT).strftime("%Y-%m-%d %H:%M")
    return f"Reminder: {kind} #{item_id} due {when} (EAT): "


def reminder_message(kind, item_id, title, due):
    return reminder_key(kind, item_id, due) + title
