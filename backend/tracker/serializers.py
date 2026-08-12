from rest_framework import serializers
from .models import DailyProject


class DailyProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model  = DailyProject
        fields = '__all__'
        read_only_fields = ['owner', 'created_at', 'updated_at']
