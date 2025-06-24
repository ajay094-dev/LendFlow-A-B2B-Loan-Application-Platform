from django.urls import path
from .views import (
    UserOnboardingStep1View,
    UserOnboardingStep2View,
    UserOnboardingSubmitView,
    FullUserProfileDetailView
)

urlpatterns = [
    path('onboarding/step1/', UserOnboardingStep1View.as_view(), name='onboarding_step1_create'),
    path('onboarding/step1/<int:pk>/', UserOnboardingStep1View.as_view(), name='onboarding_step1_update'),
    path('onboarding/step2/<int:pk>/', UserOnboardingStep2View.as_view(), name='onboarding_step2'),
    path('onboarding/submit/<int:pk>/', UserOnboardingSubmitView.as_view(), name='onboarding_submit'),
    path('onboarding/<int:pk>/', FullUserProfileDetailView.as_view(), name='full_profile_detail'),
]