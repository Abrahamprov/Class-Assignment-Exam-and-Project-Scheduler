"""Time rules shared by the class and exam clash checks"""

END_NOT_AFTER_START ="End time must be after start time"

def validate_times(start_time, end_time):
    """Raise valueError unless the class or exam ends after it starts."""
    if end_time <= start_time:
        raise ValueError(END_NOT_AFTER_START)


def times_overlap(new_start, new_end, old_start, old_end):
    """True if the two time ranges overlap. Back-to-back ranges do not."""
    return new_start < old_end and new_end >old_start
