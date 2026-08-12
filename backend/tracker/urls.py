from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DailyProjectViewSet

router = DefaultRouter()
router.register('daily', DailyProjectViewSet, basename='daily')

urlpatterns = [path('', include(router.urls))]
