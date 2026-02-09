from rest_framework import serializers
from .models import File

class FileSerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()

    class Meta:
        model = File
        fields = ['id', 'file', 'original_filename', 'file_type', 'size', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at', 'file']

    def get_file(self, obj):
        request = self.context.get('request')
        if obj.content.file and hasattr(obj.content.file, 'url'):
            return request.build_absolute_uri(obj.content.file.url)
        return None