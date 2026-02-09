import django_filters
from .models import File
from datetime import timedelta

class FileFilter(django_filters.FilterSet):
    min_size = django_filters.NumberFilter(field_name="size", lookup_expr='gte')
    max_size = django_filters.NumberFilter(field_name="size", lookup_expr='lte')
    uploaded_at__gte = django_filters.DateFilter(field_name="uploaded_at", lookup_expr='gte')
    uploaded_at__lte = django_filters.DateFilter(method='filter_uploaded_at_lte')

    class Meta:
        model = File
        fields = ['file_type', 'min_size', 'max_size', 'uploaded_at__gte', 'uploaded_at__lte']

    def filter_uploaded_at_lte(self, queryset, name, value):
        # value is a datetime.date object
        # Add one day to include the entire end date
        if value:
            next_day = value + timedelta(days=1)
            return queryset.filter(uploaded_at__lt=next_day)
        return queryset
