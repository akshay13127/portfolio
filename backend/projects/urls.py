from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (ProjectViewSet, TagViewSet, UpdateViewSet,
                    SkillViewSet, ExperienceViewSet, TestimonialViewSet, PhotoViewSet,
                    FailedProjectViewSet, LearningItemViewSet,
                    GuestbookViewSet, DayTimelineViewSet)

router = DefaultRouter()
router.register('projects',       ProjectViewSet,       basename='project')
router.register('tags',           TagViewSet,           basename='tag')
router.register('updates',        UpdateViewSet,        basename='update')
router.register('skills',         SkillViewSet,         basename='skill')
router.register('experiences',    ExperienceViewSet,    basename='experience')
router.register('testimonials',   TestimonialViewSet,   basename='testimonial')
router.register('photos',         PhotoViewSet,         basename='photo')
router.register('failed-projects',FailedProjectViewSet, basename='failed-project')
router.register('learning',       LearningItemViewSet,  basename='learning')
router.register('guestbook',      GuestbookViewSet,     basename='guestbook')
router.register('day-timeline',   DayTimelineViewSet,   basename='day-timeline')

urlpatterns = [path('', include(router.urls))]
