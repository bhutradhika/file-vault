from django.contrib import admin
from .models import File, FileContent

@admin.register(FileContent)
class FileContentAdmin(admin.ModelAdmin):
    list_display = ['id', 'file_hash', 'size', 'uploaded_at']
    search_fields = ['file_hash']
    readonly_fields = ['file_hash', 'uploaded_at']

@admin.register(File)
class FileAdmin(admin.ModelAdmin):
    list_display = ['id', 'original_filename', 'file_type', 'size', 'uploaded_at', 'content']
    search_fields = ['original_filename', 'file_type']
    list_filter = ['file_type', 'uploaded_at']
    readonly_fields = ['uploaded_at']
    raw_id_fields = ['content']
