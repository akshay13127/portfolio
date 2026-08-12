from rest_framework import serializers
from .models import Project, Tag, ProjectImage, Update, Skill, Experience, Testimonial, Photo


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Skill
        fields = ['id', 'name', 'category', 'level', 'icon_url', 'order']


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Experience
        fields = ['id', 'type', 'role', 'company', 'location',
                  'start_date', 'end_date', 'description', 'order']


class TestimonialSerializer(serializers.ModelSerializer):
    avatar_display = serializers.SerializerMethodField()

    class Meta:
        model  = Testimonial
        fields = ['id', 'name', 'role', 'avatar', 'avatar_url', 'avatar_display',
                  'quote', 'rating', 'featured', 'order']

    def get_avatar_display(self, obj):
        if obj.avatar:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url
        return obj.avatar_url or None


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Photo
        fields = ['id', 'image', 'caption', 'category', 'order']

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Tag
        fields = ['id', 'name', 'color']


class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model  = ProjectImage
        fields = ['id', 'image', 'caption', 'order']


class ProjectSerializer(serializers.ModelSerializer):
    tags        = TagSerializer(many=True, read_only=True)
    tag_ids     = serializers.PrimaryKeyRelatedField(
                    queryset=Tag.objects.all(), many=True,
                    write_only=True, source='tags', required=False)
    images      = ProjectImageSerializer(many=True, read_only=True)
    owner_name  = serializers.CharField(source='owner.username', read_only=True)

    class Meta:
        model  = Project
        fields = [
            'id', 'title', 'slug', 'short_desc', 'content',
            'cover_image', 'demo_url', 'github_url',
            'tags', 'tag_ids', 'images',
            'status', 'featured', 'views',
            'created_at', 'updated_at', 'owner_name',
            'architecture_nodes', 'architecture_edges',
        ]
        read_only_fields = ['slug', 'views', 'created_at', 'updated_at', 'owner_name']

    def create(self, validated_data):
        tags = validated_data.pop('tags', [])
        project = Project.objects.create(**validated_data)
        project.tags.set(tags)
        return project

    def update(self, instance, validated_data):
        tags = validated_data.pop('tags', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tags is not None:
            instance.tags.set(tags)
        return instance


class UpdateSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True, default=None)

    class Meta:
        model  = Update
        fields = ['id', 'emoji', 'message', 'project', 'project_title', 'created_at']
        read_only_fields = ['created_at']

from .models import (Project, Tag, ProjectImage, Update, Skill, Experience,
                     Testimonial, Photo, FailedProject, LearningItem,
                     GuestbookEntry, DayTimelineItem, ArchitectureDiagram)


class FailedProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model  = FailedProject
        fields = ['id', 'title', 'year', 'what_failed', 'what_learned',
                  'lesson_tag', 'stack', 'order', 'created_at']
        read_only_fields = ['created_at']


class LearningItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = LearningItem
        fields = ['id', 'title', 'source', 'url', 'progress', 'emoji',
                  'is_active', 'started_at', 'order', 'updated_at']
        read_only_fields = ['updated_at']


class GuestbookEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model  = GuestbookEntry
        fields = ['id', 'name', 'role', 'message', 'avatar_url',
                  'website', 'approved', 'pinned', 'created_at']
        read_only_fields = ['approved', 'pinned', 'created_at']


class GuestbookEntryAdminSerializer(serializers.ModelSerializer):
    """Full serializer for owner — can set approved/pinned"""
    class Meta:
        model  = GuestbookEntry
        fields = '__all__'
        read_only_fields = ['created_at']


class DayTimelineItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = DayTimelineItem
        fields = ['id', 'time', 'title', 'description', 'emoji', 'color', 'order']


class ArchitectureDiagramSerializer(serializers.ModelSerializer):
    class Meta:
        model  = ArchitectureDiagram
        fields = ['id', 'project', 'title', 'description', 'nodes', 'edges', 'updated_at']
        read_only_fields = ['updated_at']


from .models import FailedProject, LearningItem, GuestbookEntry, DayTimelineItem


class FailedProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model  = FailedProject
        fields = ['id', 'title', 'year', 'what_it_was', 'what_went_wrong',
                  'what_i_learned', 'tech_stack', 'emoji', 'order']


class LearningItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = LearningItem
        fields = ['id', 'title', 'resource_type', 'source', 'url',
                  'progress', 'status', 'started_at', 'notes', 'order']


class GuestbookEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model  = GuestbookEntry
        fields = ['id', 'name', 'role', 'message', 'emoji', 'approved', 'pinned', 'created_at']
        read_only_fields = ['approved', 'pinned', 'created_at']


class DayTimelineItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = DayTimelineItem
        fields = ['id', 'time', 'title', 'description', 'emoji', 'category', 'order']
