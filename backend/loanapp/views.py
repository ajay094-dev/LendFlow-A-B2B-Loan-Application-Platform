# loanapp/views.py
import decimal
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import generics
from rest_framework.permissions import IsAdminUser
from django.contrib.auth import get_user_model, login, authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from dj_rest_auth.jwt_auth import set_jwt_cookies

from .models import (
    LoanApplication, FundingInfo, CompanyInfo, FinancialInfo,
    OwnershipInfo, DocumentInfo, Prequalification
)
from .serializers import (
    LoanApplicationDetailSerializer, PrequalificationSerializer,
    CompleteRegistrationSerializer, LoanApplicationListSerializer,
    AdminLoanApplicationSerializer
)

class ApplicationDataAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get_application(self, user):
        """Helper method to get the latest draft application for a user."""
        return LoanApplication.objects.filter(
            user=user,
            status=LoanApplication.ApplicationStatus.DRAFT
        ).order_by('-created_at').first()

    def get(self, request):
        """Fetch the user's current loan application draft."""
        application = self.get_application(request.user)
        if application:
            serializer = LoanApplicationDetailSerializer(application)
            return Response(serializer.data)
        return Response({}, status=status.HTTP_200_OK)

    def post(self, request):
        """Create or update the user's loan application draft."""
        application = self.get_application(request.user)
        
        # If no draft application exists, create a new one.
        if not application:
            application = LoanApplication.objects.create(user=request.user)

        data = request.data
        
        # This logic for updating related models remains correct
        if 'funding_info' in data:
            FundingInfo.objects.update_or_create(
                application=application, defaults=data.get('funding_info')
            )
        if 'company_info' in data:
            CompanyInfo.objects.update_or_create(
                application=application, defaults=data.get('company_info')
            )
        # ... (and so on for your other info models)
        if 'financial_info' in data:
            FinancialInfo.objects.update_or_create(
                application=application, defaults=data.get('financial_info')
            )
        if 'ownership_info' in data:
            OwnershipInfo.objects.update_or_create(
                application=application, defaults=data.get('ownership_info')
            )
        if 'document_info' in data:
            DocumentInfo.objects.update_or_create(
                application=application, defaults=data.get('document_info')
            )

        # Return the full, updated application state
        serializer = LoanApplicationDetailSerializer(application)
        return Response(serializer.data, status=status.HTTP_200_OK)


# We will also need a simple view to handle the final submission status change
class ApplicationSubmitAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            application = LoanApplication.objects.get(user=request.user)
            application.status = LoanApplication.ApplicationStatus.SUBMITTED
            application.save()
            return Response({"status": "Application submitted successfully."}, status=status.HTTP_200_OK)
        except LoanApplication.DoesNotExist:
            return Response({"error": "No application found to submit."}, status=status.HTTP_404_NOT_FOUND)

    
    
class PrequalificationSubmitAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PrequalificationSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            
            # --- Pre-qualification Logic  ---
            is_eligible = True
            rejection_reason = None
            eligible_amount = 0

            # Example: Use credit score and years in business for logic
            if data['years_in_business'] < 1:
                is_eligible = False
                rejection_reason = "Business must be operating for at least 1 year."
            elif data['credit_score_range'] in ['Below 550', '550-600']:
                is_eligible = False
                rejection_reason = "A higher credit score is required for pre-qualification."
            
            if is_eligible:
                calculated_amount = data['annual_revenue'] * decimal.Decimal('0.20')
                eligible_amount = min(data['loan_amount'], calculated_amount)
            # --- End of Logic ---

            # Save the pre-qualification attempt to the database
            prequal_instance = serializer.save(
                is_eligible=is_eligible,
                eligible_amount=eligible_amount,
                rejection_reason=rejection_reason
            )
            
            # Return the results, including the ID for the next step
            return Response({
                "prequalification_id": prequal_instance.id,
                "is_eligible": prequal_instance.is_eligible,
                "eligible_amount": str(prequal_instance.eligible_amount),
                "rejection_reason": prequal_instance.rejection_reason,
            }, status=status.HTTP_201_CREATED)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


User = get_user_model()

class CompleteRegistrationAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CompleteRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            prequal = Prequalification.objects.get(pk=data['prequalification_id'])

            # Check if user already exists
            if User.objects.filter(email=prequal.email).exists():
                return Response(
                    {"error": "An account with this email already exists."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Create the new user
            user = User.objects.create_user(
                username=prequal.email,  # Use email as username
                email=prequal.email,
                password=data['password1'],
                name=f"{prequal.first_name} {prequal.last_name}"
            )

            # Link the prequalification record to the new user
            prequal.user = user
            prequal.save()

            # Authenticate the user to prepare for login
            authenticated_user = authenticate(
                request,
                username=prequal.email,
                password=data['password1']
            )

            if authenticated_user is not None:
                # --- THIS IS THE FIX ---
                # Create a response object
                response = Response(
                    {"status": "Registration complete and user logged in."},
                    status=status.HTTP_200_OK
                )

                # Create JWT refresh and access tokens
                refresh = RefreshToken.for_user(authenticated_user)

                # Set the JWTs as httpOnly cookies on the response
                set_jwt_cookies(response, refresh.access_token, refresh)

                # Also perform a standard session login
                login(request, authenticated_user)

                return response

            return Response(
                {"error": "Authentication failed after user creation."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class LoanApplicationListView(generics.ListAPIView):
    """
    Lists all submitted LoanApplications for the currently authenticated user.
    """
    serializer_class = LoanApplicationListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # This ensures users can only see their own applications
        return LoanApplication.objects.filter(user=self.request.user).order_by("-created_at")
    

class UserApplicationStatusView(APIView):
    """
    Checks the user's current status:
    - Do they have submitted applications?
    - If not, do they have a successful pre-qualification?
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Check for submitted applications first
        if LoanApplication.objects.filter(user=request.user).exists():
            return Response({"status": "HAS_APPLICATIONS"})

        # If no applications, check for the most recent successful pre-qualification
        latest_prequal = Prequalification.objects.filter(
            user=request.user, 
            is_eligible=True
        ).order_by('-created_at').first()

        if latest_prequal:
            return Response({
                "status": "PREQUALIFIED",
                "prequal_amount": str(latest_prequal.eligible_amount)
            })

        # If neither, they are a new user
        return Response({"status": "NEW_USER"})

class AdminLoanApplicationDetailView(generics.RetrieveAPIView):
    """
    Provides all details for a single loan application.
    Accessible only by admin/staff users.
    """
    queryset = LoanApplication.objects.all()
    serializer_class = AdminLoanApplicationSerializer
    permission_classes = [IsAdminUser] # Restricts access to staff users


# backend/loanapp/views.py

class AdminLoanApplicationListView(generics.ListAPIView):
    """
    Lists all submitted LoanApplications for admin users.
    """
    serializer_class = LoanApplicationListSerializer
    permission_classes = [IsAdminUser] # Restricts access to staff users

    def get_queryset(self):
        # Returns all applications, ordered by the most recent
        return LoanApplication.objects.all().order_by("-created_at")