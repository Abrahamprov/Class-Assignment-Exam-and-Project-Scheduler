from datetime import time 
from unittest import TestCase

from schedule.clashes import END_NOT_AFTER_START, times_overlap, validate_times

class ValidateTimesTests(TestCase):
    def test_end_after_start_is_accepted(self):
        validate_times(time(8,0), time(9,0))

    def test_end_after_start_is_refused(self):
        with self.assertRaisesRegex(ValueError, END_NOT_AFTER_START):
            validate_times(time(9,0), time(8,0))


class TimesOverlapTest(TestCase):
    def overlaps(self, start, end):
        """COmpare a new range with an exsisting 09:00 to 11:00 one."""
        return times_overlap(start, end, time(9,0), time(11,0))

    def test_partial_overlap(self):
        self.assertTrue(self.overlaps(time(8,0), time(9,30)))
        self.assertTrue(self.overlaps(time(10, 30), time(12, 0)))

    def test_same_insde_and_around(self):
        self.assertTrue(self.overlaps(time(9, 0), time(11, 0)))
        self.assertTrue(self.overlaps(time(9, 30), time(10, 0)))
        self.assertTrue(self.overlaps(time(8, 0), time(12, 0)))

    def test_back_to_back_is_not_a_clash(self):
        self.assertFalse(self.overlaps(time(8, 0), time(9, 0)))
        self.assertFalse(self.overlaps(time(11, 0), time(12, 0)))

    def test_completely_separate(self):
        self.assertFalse(self.overlaps(time(13, 0), time(14, 0)))
        
