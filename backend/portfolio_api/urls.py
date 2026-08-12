from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    # Auth — GitHub OAuth + JWT /auth/github/  /auth/github/callback/  /auth/me/
    path('auth/', include('auth_app.urls')),
    # Projects API  /api/projects/  /api/tags/  /api/updates/
    path('api/', include('projects.urls')),
    # Tracker API (owner-only)  /api/tracker/daily/
    path('api/tracker/', include('tracker.urls')),
]

# Serve local media in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
