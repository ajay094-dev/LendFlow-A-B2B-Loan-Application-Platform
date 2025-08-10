# loanapp/views.py
import decimal
import requests
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import generics
from rest_framework.permissions import IsAdminUser
from django.contrib.auth import get_user_model, login, authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from dj_rest_auth.jwt_auth import set_jwt_cookies
from django.conf import settings
from datetime import datetime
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
        
        # If no DRAFT application exists, create a new one.
        if not application:
            application = LoanApplication.objects.create(user=request.user)

        data = request.data
        
        if 'funding_info' in data:
            FundingInfo.objects.update_or_create(
                application=application, defaults=data.get('funding_info')
            )
        if 'company_info' in data:
            CompanyInfo.objects.update_or_create(
                application=application, defaults=data.get('company_info')
            )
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



class ApplicationSubmitAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            # Find the most recent DRAFT application for this user
            application = LoanApplication.objects.filter(
                user=request.user,
                status=LoanApplication.ApplicationStatus.DRAFT
            ).latest('created_at')
        except LoanApplication.DoesNotExist:
            return Response({"error": "No draft application found to submit."}, status=status.HTTP_404_NOT_FOUND)

        missing_steps = []
        if not hasattr(application, 'funding_info'):
            missing_steps.append("Step 1: Funding Information")
        if not hasattr(application, 'company_info'):
            missing_steps.append("Step 2: Company Information")
        if not hasattr(application, 'financial_info'):
            missing_steps.append("Step 3: Financial Information")
        if not hasattr(application, 'ownership_info'):
            missing_steps.append("Step 4: Ownership Information")
        if not hasattr(application, 'document_info'):
            missing_steps.append("Step 5: Document Upload")

        if missing_steps:
            error_message = "Your application is incomplete. Please fill out the following sections: " + ", ".join(missing_steps)
            return Response(
                {"error": error_message},
                status=status.HTTP_400_BAD_REQUEST
            )
        

        # --- NEW LOGIC: RUN CREDIT CHECK ---
        try:
            # Get the first owner's data from the related OwnershipInfo
            owner_data = application.ownership_info.owners[0]
            ssn = owner_data.get('ssn')
            dob_str = owner_data.get('dob')

            # Format the DOB correctly for the microservice
            dob_datetime = datetime.fromisoformat(dob_str.replace('Z', '+00:00'))
            formatted_dob = dob_datetime.strftime('%Y-%m-%d')

            # Call the microservice
            microservice_url = "http://microservice:8001/run/equifax-credit-check"
            headers = {"X-API-Key": settings.MICROSERVICE_API_KEY}
            payload = {"ssn": ssn, "dob": formatted_dob}
            
            response = requests.post(microservice_url, headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            credit_report = response.json()

            # --- DECISION LOGIC ---
            if credit_report.get('credit_score', 0) >= 650:
                application.status = LoanApplication.ApplicationStatus.SUBMITTED
                final_status = "SUBMITTED"
            else:
                application.status = LoanApplication.ApplicationStatus.REJECTED
                final_status = "REJECTED"
            
            application.save()

            return Response({
                "final_status": final_status,
                "message": "Application processed successfully.",
                "credit_report": credit_report
            }, status=status.HTTP_200_OK)

        except (IndexError, KeyError, requests.exceptions.RequestException) as e:
            # Handle errors like missing owner data or microservice failure
            application.status = LoanApplication.ApplicationStatus.UNDER_REVIEW
            application.save()
            return Response(
                {"final_status": "UNDER_REVIEW", "message": "Could not process credit check automatically. Your application will be reviewed manually.", "details": str(e)},
                status=status.HTTP_200_OK
            )
    
    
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
                calculated_amount = data['annual_revenue'] * decimal.Decimal('0.50')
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
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_apps = LoanApplication.objects.filter(user=request.user)

        if user_apps.filter(status=LoanApplication.ApplicationStatus.DRAFT).exists():
            return Response({"status": "HAS_DRAFT_APPLICATION"})

        if user_apps.exists():
            return Response({"status": "HAS_SUBMITTED_APPLICATIONS"})

        latest_prequal = Prequalification.objects.filter(
            user=request.user, 
            is_eligible=True
        ).order_by('-created_at').first()
        if latest_prequal:
            return Response({
                "status": "PREQUALIFIED",
                "prequal_amount": str(latest_prequal.eligible_amount)
            })

        return Response({"status": "NEW_USER"})

class AdminLoanApplicationDetailView(generics.RetrieveUpdateAPIView): 
    """
    Provides and allows updates for a single loan application.
    Accessible only by admin/staff users.
    """
    queryset = LoanApplication.objects.all()
    serializer_class = AdminLoanApplicationSerializer
    permission_classes = [IsAdminUser]



class AdminLoanApplicationListView(generics.ListAPIView):
    """
    Lists all submitted LoanApplications for admin users.
    """
    serializer_class = LoanApplicationListSerializer
    permission_classes = [IsAdminUser] 

    def get_queryset(self):
        # Returns all applications, ordered by the most recent
        return LoanApplication.objects.all().order_by("-created_at")
    

class ApplicationCreateAPIView(APIView):
    """
    Creates a new, blank loan application draft for the current user.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Check if the user already has an active draft
        if LoanApplication.objects.filter(user=request.user, status=LoanApplication.ApplicationStatus.DRAFT).exists():
            return Response(
                {"error": "You already have an application in progress."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create the new application
        new_application = LoanApplication.objects.create(user=request.user)
        serializer = LoanApplicationDetailSerializer(new_application)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ApplicationDeleteAPIView(generics.DestroyAPIView):
    """
    Deletes a loan application.
    """
    permission_classes = [IsAuthenticated]
    queryset = LoanApplication.objects.all()

    def get_queryset(self):
        # Ensure users can only delete their own applications
        return self.queryset.filter(user=self.request.user)
    

class UserApplicationDetailView(generics.RetrieveAPIView):
    """
    Provides all details for a single loan application owned by the current user.
    """
    serializer_class = LoanApplicationDetailSerializer # We can reuse the detailed serializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # This is the key security step: ensure users can only see their own applications.
        return LoanApplication.objects.filter(user=self.request.user)
    

class MockCreditCheckGatewayView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ssn = request.data.get("ssn")
        dob = request.data.get("dob")

        if not ssn or not dob:
            return Response(
                {"error": "SSN and DOB are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            dob_datetime = datetime.fromisoformat(dob.replace('Z', '+00:00'))
            formatted_dob = dob_datetime.strftime('%Y-%m-%d')
        except ValueError:
            return Response({"error": "Invalid DOB format received."}, status=status.HTTP_400_BAD_REQUEST)
        # ---------------------

        microservice_url = "http://microservice:8001/run/equifax-credit-check"
        headers = {
            "X-API-Key": settings.MICROSERVICE_API_KEY,
            "Content-Type": "application/json"
        }

        payload = {
            "ssn": ssn,
            "dob": formatted_dob 
        }

        try:
            response = requests.post(microservice_url, headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            return Response(response.json(), status=response.status_code)
        except requests.exceptions.RequestException as e:
            return Response(
                {"error": "Failed to connect to the credit check service.", "details": str(e)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )