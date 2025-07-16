# loanapp/urls.py

from django.urls import path
from .views import LoanDraftAPIView

urlpatterns = [
    path('loan/draft/', LoanDraftAPIView.as_view(), name='loan_draft_api'),
]