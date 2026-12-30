from django.db import models


class Section(models.Model):
    name = models.CharField(max_length=50)
    department = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ["department", "year", "name"]

    def __str__(self):
        return f"{self.department} - Year {self.year} - {self.name}"