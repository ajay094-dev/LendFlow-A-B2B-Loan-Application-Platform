from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import RetrieveAPIView
from .models import UserProfile, SensitiveData
from .serializers import UserProfileSerializer, SensitiveDataSerializer
from rest_framework.permissions import AllowAny

class UserOnboardingStep1View(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = UserProfileSerializer(data=request.data)
        if serializer.is_valid(raise_exception=True):
            user_profile = serializer.save(form_step=1)
            return Response(UserProfileSerializer(user_profile).data, status=status.HTTP_201_CREATED)

    def patch(self, request, pk, *args, **kwargs):
        try:
            user_profile = UserProfile.objects.get(pk=pk)
        except UserProfile.DoesNotExist:
            return Response({"detail": "User profile not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserProfileSerializer(user_profile, data=request.data, partial=True)
        if serializer.is_valid(raise_exception=True):
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)

class UserOnboardingStep2View(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk, *args, **kwargs):
        try:
            user_profile = UserProfile.objects.get(pk=pk)
        except UserProfile.DoesNotExist:
            return Response({"detail": "User profile not found."}, status=status.HTTP_404_NOT_FOUND)

        if hasattr(user_profile, 'sensitive_data'):
            sensitive_data = user_profile.sensitive_data
            serializer = SensitiveDataSerializer(sensitive_data, data=request.data, partial=True)
        else:
            serializer = SensitiveDataSerializer(data=request.data)

        if serializer.is_valid(raise_exception=True):
            sensitive_data = serializer.save(user_profile=user_profile)
            user_profile.form_step = 2
            user_profile.save()
            return Response(SensitiveDataSerializer(sensitive_data).data, status=status.HTTP_200_OK)

class UserOnboardingSubmitView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk, *args, **kwargs):
        try:
            user_profile = UserProfile.objects.get(pk=pk)
        except UserProfile.DoesNotExist:
            return Response({"detail": "User profile not found."}, status=status.HTTP_404_NOT_FOUND)

        if not hasattr(user_profile, 'sensitive_data'):
            return Response({"detail": "Sensitive data not provided yet."}, status=status.HTTP_400_BAD_REQUEST)

        user_profile.is_completed = True
        user_profile.form_step = 3
        user_profile.save()
        return Response({"message": "Data submitted successfully!", "user_profile_id": user_profile.id}, status=status.HTTP_200_OK)

class FullUserProfileDetailView(RetrieveAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [AllowAny]

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        user_profile_data = self.get_serializer(instance).data
        sensitive_data_data = {}
        if hasattr(instance, 'sensitive_data'):
            sensitive_data_serializer = SensitiveDataSerializer(instance.sensitive_data)
            sensitive_data_data = sensitive_data_serializer.data
            sensitive_data_data['ssn'] = f"***-**-{sensitive_data_data['ssn'][-4:]}" if sensitive_data_data.get('ssn') else None
            sensitive_data_data['dob'] = sensitive_data_data['dob']

        response_data = {
            **user_profile_data,
            'sensitive_info': sensitive_data_data
        }
        return Response(response_data)