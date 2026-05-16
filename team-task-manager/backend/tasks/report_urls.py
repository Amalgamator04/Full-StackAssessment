from django.urls import path
from .report_views import WorkSummaryView

urlpatterns = [
    path('work-summary/', WorkSummaryView.as_view(), name='work-summary'),
]
