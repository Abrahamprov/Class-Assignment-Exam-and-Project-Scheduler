from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register("courses", views.CourseViewSet)
router.register("sections", views.SectionViewSet)
router.register("rooms", views.RoomViewSet)
router.register("classes", views.ClassSessionViewSet, basename="class")
router.register("exams", views.ExamViewSet, basename="exam")

urlpatterns = router.urls
