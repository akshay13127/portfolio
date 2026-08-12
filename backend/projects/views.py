from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Project, Tag, ProjectImage, Update, Skill, Experience, Testimonial, Photo
from .serializers import (ProjectSerializer, TagSerializer, ProjectImageSerializer,
                          UpdateSerializer, SkillSerializer, ExperienceSerializer,
                          TestimonialSerializer, PhotoSerializer)


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return getattr(obj, 'owner', None) == request.user


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class   = ProjectSerializer
    permission_classes = [IsOwnerOrReadOnly]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['title', 'short_desc', 'content', 'tags__name']
    ordering_fields    = ['created_at', 'updated_at', 'views', 'title']
    ordering           = ['-created_at']
    lookup_field       = 'slug'

    def get_queryset(self):
        qs = Project.objects.prefetch_related('tags', 'images').select_related('owner')
        # tag filter
        tag = self.request.query_params.get('tag')
        if tag:
            qs = qs.filter(tags__name__iexact=tag)
        # status filter
        st = self.request.query_params.get('status')
        if st:
            qs = qs.filter(status=st)
        # featured filter
        if self.request.query_params.get('featured') == 'true':
            qs = qs.filter(featured=True)
        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Project.objects.filter(pk=instance.pk).update(views=instance.views + 1)
        return Response(self.get_serializer(instance).data)

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def upload_image(self, request, slug=None):
        project = self.get_object()
        s = ProjectImageSerializer(data=request.data)
        if s.is_valid():
            s.save(project=project)
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


class TagViewSet(viewsets.ModelViewSet):
    queryset           = Tag.objects.all()
    serializer_class   = TagSerializer
    permission_classes = [IsOwnerOrReadOnly]


class UpdateViewSet(viewsets.ModelViewSet):
    serializer_class = UpdateSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Update.objects.select_related('project', 'owner').all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class SkillViewSet(viewsets.ModelViewSet):
    queryset           = Skill.objects.all()
    serializer_class   = SkillSerializer
    permission_classes = [IsOwnerOrReadOnly]


class ExperienceViewSet(viewsets.ModelViewSet):
    serializer_class   = ExperienceSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = Experience.objects.all()
        t = self.request.query_params.get('type')
        if t:
            qs = qs.filter(type=t)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class TestimonialViewSet(viewsets.ModelViewSet):
    serializer_class   = TestimonialSerializer
    permission_classes = [IsOwnerOrReadOnly]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Testimonial.objects.all()
        if self.request.query_params.get('featured') == 'true':
            qs = qs.filter(featured=True)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class PhotoViewSet(viewsets.ModelViewSet):
    serializer_class   = PhotoSerializer
    permission_classes = [IsOwnerOrReadOnly]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Photo.objects.all()
        cat = self.request.query_params.get('category')
        if cat:
            qs = qs.filter(category=cat)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

from .models import (Project, Tag, ProjectImage, Update, Skill, Experience,
                     Testimonial, Photo, FailedProject, LearningItem,
                     GuestbookEntry, DayTimelineItem, ArchitectureDiagram)
from .serializers import (ProjectSerializer, TagSerializer, ProjectImageSerializer,
                          UpdateSerializer, SkillSerializer, ExperienceSerializer,
                          TestimonialSerializer, PhotoSerializer,
                          FailedProjectSerializer, LearningItemSerializer,
                          GuestbookEntrySerializer, GuestbookEntryAdminSerializer,
                          DayTimelineItemSerializer, ArchitectureDiagramSerializer)
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status as drf_status


class FailedProjectViewSet(viewsets.ModelViewSet):
    serializer_class   = FailedProjectSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        return FailedProject.objects.all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class LearningItemViewSet(viewsets.ModelViewSet):
    serializer_class   = LearningItemSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = LearningItem.objects.all()
        if self.request.query_params.get('active') == 'true':
            qs = qs.filter(is_active=True)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class GuestbookViewSet(viewsets.ModelViewSet):
    """
    - Public: GET list (approved only), POST (creates pending entry)
    - Owner: see all, approve, pin, delete
    """
    def get_serializer_class(self):
        user = self.request.user
        is_owner = user.is_authenticated and user.is_staff
        if is_owner and self.action in ['list', 'retrieve', 'partial_update', 'update']:
            return GuestbookEntryAdminSerializer
        return GuestbookEntrySerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'create']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        is_owner = user.is_authenticated and user.is_staff
        if is_owner:
            return GuestbookEntry.objects.all()
        return GuestbookEntry.objects.filter(approved=True)

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def approve(self, request, pk=None):
        entry = self.get_object()
        entry.approved = not entry.approved
        entry.save()
        return Response({'approved': entry.approved})

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def pin(self, request, pk=None):
        entry = self.get_object()
        entry.pinned = not entry.pinned
        entry.save()
        return Response({'pinned': entry.pinned})


class DayTimelineViewSet(viewsets.ModelViewSet):
    serializer_class   = DayTimelineItemSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        return DayTimelineItem.objects.all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class ArchitectureViewSet(viewsets.ModelViewSet):
    serializer_class   = ArchitectureDiagramSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        return ArchitectureDiagram.objects.select_related('project').all()

    def get_by_project(self, request, project_slug=None):
        try:
            diagram = ArchitectureDiagram.objects.get(project__slug=project_slug)
            return Response(ArchitectureDiagramSerializer(diagram).data)
        except ArchitectureDiagram.DoesNotExist:
            return Response({'detail': 'No architecture diagram yet.'}, status=404)


from .models import FailedProject, LearningItem, GuestbookEntry, DayTimelineItem
from .serializers import (FailedProjectSerializer, LearningItemSerializer,
                           GuestbookEntrySerializer, DayTimelineItemSerializer)


class FailedProjectViewSet(viewsets.ModelViewSet):
    serializer_class   = FailedProjectSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        return FailedProject.objects.all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class LearningItemViewSet(viewsets.ModelViewSet):
    serializer_class   = LearningItemSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = LearningItem.objects.all()
        status = self.request.query_params.get('status')
        if status:
            qs = qs.filter(status=status)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class GuestbookViewSet(viewsets.ModelViewSet):
    serializer_class = GuestbookEntrySerializer

    def get_permissions(self):
        # Anyone can POST (submit), only owner can approve/delete
        if self.action == 'create':
            return [permissions.AllowAny()]
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = GuestbookEntry.objects.all()
        # Public only sees approved entries
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(approved=True)
        return qs

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        entry = self.get_object()
        entry.approved = True
        entry.save()
        return Response({'status': 'approved'})

    @action(detail=True, methods=['post'])
    def pin(self, request, pk=None):
        entry = self.get_object()
        entry.pinned = not entry.pinned
        entry.save()
        return Response({'pinned': entry.pinned})


class DayTimelineViewSet(viewsets.ModelViewSet):
    serializer_class   = DayTimelineItemSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        return DayTimelineItem.objects.all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
