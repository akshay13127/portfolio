from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify
import uuid


class Tag(models.Model):
    name  = models.CharField(max_length=50, unique=True)
    color = models.CharField(max_length=7, default='#FF2D20')

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Project(models.Model):
    STATUS_CHOICES = [
        ('live',     'Live'),
        ('wip',      'Work in Progress'),
        ('archived', 'Archived'),
    ]

    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='projects')
    title       = models.CharField(max_length=200)
    slug        = models.SlugField(max_length=220, unique=True, blank=True)
    short_desc  = models.CharField(max_length=300, blank=True)
    content     = models.TextField(blank=True, help_text='Markdown content')
    cover_image = models.ImageField(upload_to='projects/covers/', null=True, blank=True)
    demo_url    = models.URLField(blank=True)
    github_url  = models.URLField(blank=True)
    tags        = models.ManyToManyField(Tag, blank=True, related_name='projects')
    status      = models.CharField(max_length=20, choices=STATUS_CHOICES, default='wip')
    featured              = models.BooleanField(default=False)
    architecture_nodes    = models.JSONField(default=list, blank=True, help_text='ReactFlow nodes')
    architecture_edges    = models.JSONField(default=list, blank=True, help_text='ReactFlow edges')
    views       = models.PositiveIntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title) or 'project'
            self.slug = f"{base}-{uuid.uuid4().hex[:6]}"
        super().save(*args, **kwargs)


class ProjectImage(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='images')
    image   = models.ImageField(upload_to='projects/images/')
    caption = models.CharField(max_length=200, blank=True)
    order   = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']


class Skill(models.Model):
    CATEGORY_CHOICES = [
        ('language',   'Language'),
        ('framework',  'Framework'),
        ('cloud',      'Cloud & DevOps'),
        ('database',   'Database'),
        ('tool',       'Tool'),
        ('other',      'Other'),
    ]
    name       = models.CharField(max_length=80)
    category   = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    level      = models.PositiveIntegerField(default=80, help_text='Proficiency 0-100')
    icon_url   = models.URLField(blank=True, help_text='Optional SVG/PNG icon URL')
    order      = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['category', 'order', 'name']

    def __str__(self):
        return f"{self.name} ({self.category})"


class Experience(models.Model):
    TYPE_CHOICES = [('work', 'Work'), ('education', 'Education')]
    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='experiences')
    type        = models.CharField(max_length=20, choices=TYPE_CHOICES, default='work')
    role        = models.CharField(max_length=200)
    company     = models.CharField(max_length=200)
    location    = models.CharField(max_length=200, blank=True)
    start_date  = models.CharField(max_length=20, help_text='e.g. May 2022')
    end_date    = models.CharField(max_length=20, blank=True, help_text='Leave blank for Present')
    description = models.TextField(blank=True)
    order       = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return f"{self.role} @ {self.company}"


class Testimonial(models.Model):
    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='testimonials')
    name        = models.CharField(max_length=120)
    role        = models.CharField(max_length=200)
    avatar      = models.ImageField(upload_to='testimonials/', null=True, blank=True)
    avatar_url  = models.URLField(blank=True, help_text='Use URL instead of uploading')
    quote       = models.TextField()
    rating      = models.PositiveIntegerField(default=5)
    featured    = models.BooleanField(default=False)
    order       = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return f"{self.name} — {self.role}"


class Photo(models.Model):
    CATEGORY_CHOICES = [
        ('profile',  'Profile'),
        ('work',     'At Work'),
        ('speaking', 'Speaking'),
        ('travel',   'Travel'),
        ('other',    'Other'),
    ]
    owner    = models.ForeignKey(User, on_delete=models.CASCADE, related_name='photos')
    image    = models.ImageField(upload_to='photos/')
    caption  = models.CharField(max_length=200, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    order    = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return self.caption or f"Photo {self.id}"


class Update(models.Model):
    """Public activity/shipping feed."""
    owner      = models.ForeignKey(User, on_delete=models.CASCADE, related_name='updates')
    project    = models.ForeignKey(Project, on_delete=models.SET_NULL, null=True, blank=True)
    emoji      = models.CharField(max_length=10, default='🚀')
    message    = models.CharField(max_length=280)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.message


# ── Feature: Failed Projects ──────────────────────────────────────────────────
class FailedProject(models.Model):
    LESSON_TAG_CHOICES = [
        ('planning',      'Planning'),
        ('technical',     'Technical'),
        ('team',          'Team & Communication'),
        ('scope',         'Scope Creep'),
        ('timing',        'Wrong Timing'),
        ('technology',    'Wrong Tech Choice'),
    ]
    owner        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='failed_projects')
    title        = models.CharField(max_length=200)
    year         = models.CharField(max_length=10, blank=True)
    what_failed  = models.TextField(help_text='What went wrong')
    what_learned = models.TextField(help_text='Key lesson(s)')
    lesson_tag   = models.CharField(max_length=20, choices=LESSON_TAG_CHOICES, default='technical')
    stack        = models.JSONField(default=list, help_text='Tech stack attempted')
    order        = models.PositiveIntegerField(default=0)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return self.title


# ── Feature: Currently Learning ───────────────────────────────────────────────
class LearningItem(models.Model):
    SOURCE_CHOICES = [
        ('manual',   'Manual'),
        ('notion',   'Notion'),
        ('youtube',  'YouTube'),
        ('book',     'Book'),
        ('course',   'Course'),
        ('article',  'Article'),
    ]
    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_items')
    title       = models.CharField(max_length=300)
    source      = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='manual')
    url         = models.URLField(blank=True)
    progress    = models.PositiveIntegerField(default=0, help_text='0-100 percent')
    emoji       = models.CharField(max_length=10, default='📚')
    is_active   = models.BooleanField(default=True)
    started_at  = models.DateField(null=True, blank=True)
    order       = models.PositiveIntegerField(default=0)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', '-updated_at']

    def __str__(self):
        return self.title


# ── Feature: Guestbook ────────────────────────────────────────────────────────
class GuestbookEntry(models.Model):
    name       = models.CharField(max_length=120)
    role       = models.CharField(max_length=200, blank=True)
    message    = models.TextField(max_length=500)
    avatar_url = models.URLField(blank=True)
    website    = models.URLField(blank=True)
    approved   = models.BooleanField(default=False, help_text='Owner must approve before public')
    pinned     = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-pinned', '-created_at']

    def __str__(self):
        return f"{self.name}: {self.message[:50]}"


# ── Feature: Day in My Life Timeline ─────────────────────────────────────────
class DayTimelineItem(models.Model):
    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='day_timeline')
    time        = models.CharField(max_length=20, help_text='e.g. 07:00 AM')
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    emoji       = models.CharField(max_length=10, default='⏰')
    color       = models.CharField(max_length=7, default='#FF2D20', help_text='Hex color')
    order       = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.time} — {self.title}"


# ── Feature: Architecture Diagrams (for projects) ────────────────────────────
class ArchitectureDiagram(models.Model):
    project     = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='architecture')
    title       = models.CharField(max_length=200, default='System Architecture')
    description = models.TextField(blank=True)
    # React Flow node/edge data stored as JSON
    nodes       = models.JSONField(default=list, help_text='React Flow nodes array')
    edges       = models.JSONField(default=list, help_text='React Flow edges array')
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Architecture: {self.project.title}"


class FailedProject(models.Model):
    owner          = models.ForeignKey(User, on_delete=models.CASCADE, related_name='failed_projects')
    title          = models.CharField(max_length=200)
    year           = models.CharField(max_length=10)
    what_it_was    = models.TextField()
    what_went_wrong= models.TextField()
    what_i_learned = models.TextField()
    tech_stack     = models.JSONField(default=list)
    emoji          = models.CharField(max_length=10, default='💀')
    order          = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return self.title


class LearningItem(models.Model):
    RESOURCE_TYPES = [('course','Course'),('book','Book'),('video','Video'),
                      ('docs','Docs'),('project','Project'),('other','Other')]
    STATUS_CHOICES = [('active','Active'),('paused','Paused'),('completed','Completed')]

    owner         = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_items')
    title         = models.CharField(max_length=200)
    resource_type = models.CharField(max_length=20, choices=RESOURCE_TYPES, default='course')
    source        = models.CharField(max_length=200, blank=True)
    url           = models.URLField(blank=True)
    progress      = models.PositiveIntegerField(default=0)
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    started_at    = models.DateField(null=True, blank=True)
    notes         = models.TextField(blank=True)
    order         = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-id']

    def __str__(self):
        return self.title


class GuestbookEntry(models.Model):
    name       = models.CharField(max_length=120)
    role       = models.CharField(max_length=200, blank=True)
    message    = models.TextField(max_length=500)
    emoji      = models.CharField(max_length=10, default='👋')
    approved   = models.BooleanField(default=False)
    pinned     = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-pinned', '-created_at']

    def __str__(self):
        return f"{self.name}: {self.message[:50]}"


class DayTimelineItem(models.Model):
    CATEGORIES = [('morning','Morning'),('work','Deep Work'),('break','Break'),
                  ('learning','Learning'),('evening','Evening'),('other','Other')]

    owner       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='day_timeline')
    time        = models.CharField(max_length=20)
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    emoji       = models.CharField(max_length=10, default='⏰')
    category    = models.CharField(max_length=20, choices=CATEGORIES, default='work')
    order       = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.time} — {self.title}"

