from rest_framework import viewsets, status, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import File, FileContent
from .serializers import FileSerializer
from .utils import calculate_file_hash
from .constants import MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB
from .filters import FileFilter

# Create your views here.

@method_decorator(csrf_exempt, name='dispatch')
class FileViewSet(viewsets.ModelViewSet):
    queryset = File.objects.all()
    serializer_class = FileSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = FileFilter
    search_fields = ['original_filename']
    ordering_fields = ['size', 'uploaded_at', 'original_filename']

    def create(self, request, *args, **kwargs):
        files = request.FILES.getlist('file')
        if not files:
            return Response({'error': 'No files provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        uploaded_files = []
        errors = []

        for file_obj in files:
            # Validate file size using constant
            if file_obj.size > MAX_FILE_SIZE_BYTES:
                errors.append({
                    'filename': file_obj.name,
                    'error': f'File size exceeds maximum limit of {MAX_FILE_SIZE_MB}MB. Your file is {file_obj.size / (1024 * 1024):.2f}MB'
                })
                continue
            
            try:
                # Calculate hash
                file_hash = calculate_file_hash(file_obj)
                
                # Check if content exists
                content, created = FileContent.objects.get_or_create(
                    file_hash=file_hash,
                    defaults={
                        'file': file_obj,
                        'size': file_obj.size
                    }
                )
                
                # Create File metadata
                file_instance = File.objects.create(
                    content=content,
                    original_filename=file_obj.name,
                    file_type=file_obj.content_type,
                    size=file_obj.size
                )
                uploaded_files.append(file_instance)
            except Exception as e:
                errors.append({
                    'filename': file_obj.name,
                    'error': str(e)
                })
        
        response_data = {
            'uploaded': FileSerializer(uploaded_files, many=True, context={'request': request}).data,
            'errors': errors
        }
        
        if not uploaded_files and errors:
            return Response(response_data, status=status.HTTP_400_BAD_REQUEST)
            
        return Response(response_data, status=status.HTTP_201_CREATED)

    def destroy(self, request, *args, **kwargs):
        """
        Delete a File and clean up orphaned FileContent if no other Files reference it.
        """
        instance = self.get_object()
        content = instance.content
        
        # Delete the File instance
        self.perform_destroy(instance)
        
        # Check if any other Files reference this FileContent
        if not File.objects.filter(content=content).exists():
            # No other Files reference this content, delete it
            content.file.delete()  # Delete the physical file
            content.delete()  # Delete the FileContent record
        
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total_files = File.objects.count()
        total_size = File.objects.aggregate(Sum('size'))['size__sum'] or 0
        physical_size = FileContent.objects.aggregate(Sum('size'))['size__sum'] or 0
        saved_space = total_size - physical_size
        
        return Response({
            'total_files': total_files,
            'total_size': total_size,
            'physical_size': physical_size,
            'saved_space': saved_space
        })

    @action(detail=False, methods=['get'])
    def config(self, request):
        """
        Return application configuration for frontend.
        """
        return Response({
            'max_file_size_mb': MAX_FILE_SIZE_MB,
            'max_file_size_bytes': MAX_FILE_SIZE_BYTES,
        })
