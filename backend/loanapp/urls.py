# loanapp/urls.py

from django.urls import path
from .views import (
    ApplicationDataAPIView,      
    ApplicationSubmitAPIView, 
    PrequalificationSubmitAPIView,
    CompleteRegistrationAPIView,
    LoanApplicationListView,
    UserApplicationStatusView,
    AdminLoanApplicationDetailView,
    AdminLoanApplicationListView,
    ApplicationCreateAPIView,
    ApplicationDeleteAPIView,
    UserApplicationDetailView,
    MockCreditCheckGatewayView,
    )
urlpatterns = [
    # Main endpoint for getting and autosaving application data
    path('application/data/', ApplicationDataAPIView.as_view(), name='application_data_api'),
    
    # Endpoint for the final submission status change
    path('application/submit/', ApplicationSubmitAPIView.as_view(), name='application_submit_api'),

    
    path('applications/', LoanApplicationListView.as_view(), name='application_list_api'),
    path('application-status/', UserApplicationStatusView.as_view(), name='application_status_api'),
    path('prequalification/submit/', PrequalificationSubmitAPIView.as_view(), name='prequal_submit_api'),
    path('auth/complete-registration/', CompleteRegistrationAPIView.as_view(), name='complete_registration_api'),
    path(
        'admin/applications/<int:pk>/',
        AdminLoanApplicationDetailView.as_view(),
        name='admin_application_detail_api'
    ),
    path(
        'admin/applications/',
        AdminLoanApplicationListView.as_view(),
        name='admin_application_list_api'
    ),
    path('application/create/', ApplicationCreateAPIView.as_view(), name='application_create_api'),
    path('application/<int:pk>/delete/', ApplicationDeleteAPIView.as_view(), name='application_delete_api'),
    path(
        'application/<int:pk>/',
        UserApplicationDetailView.as_view(),
        name='user_application_detail_api'
    ),
    path(
        'run-credit-check/',
        MockCreditCheckGatewayView.as_view(),
        name='run_credit_check_api'
    ),
]