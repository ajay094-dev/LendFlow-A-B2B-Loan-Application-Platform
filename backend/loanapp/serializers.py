# loanapp/serializers.py

from rest_framework import serializers
from .models import  LoanApplication, Prequalification
from django.contrib.auth import get_user_model
from dj_rest_auth.serializers import UserDetailsSerializer as BaseUserDetailsSerializer
from .models import (
    LoanApplication,
    FundingInfo,
    CompanyInfo,
    FinancialInfo,
    OwnershipInfo,
    DocumentInfo,
    Prequalification,
)

# A serializer for each piece of the application
class FundingInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = FundingInfo
        exclude = ["id", "application"]

class CompanyInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyInfo
        exclude = ["id", "application"]

class FinancialInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinancialInfo
        exclude = ["id", "application"]

class OwnershipInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = OwnershipInfo
        exclude = ["id", "application"]

class DocumentInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentInfo
        exclude = ["id", "application"]


# The main serializer that combines all the pieces
class LoanApplicationDetailSerializer(serializers.ModelSerializer):
    funding_info = FundingInfoSerializer()
    company_info = CompanyInfoSerializer()
    financial_info = FinancialInfoSerializer()
    ownership_info = OwnershipInfoSerializer()
    document_info = DocumentInfoSerializer()

    class Meta:
        model = LoanApplication
        fields = [
            "user",
            "status",
            "funding_info",
            "company_info",
            "financial_info",
            "ownership_info",
            "document_info",
            "updated_at",
        ]

class PrequalificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prequalification
        # List all the fields the frontend will send
        fields = [
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "loan_amount",
            "loan_purpose",
            "loan_term_months",
            "credit_score_range",
            "annual_revenue",
            "years_in_business",
        ]


User = get_user_model()

class CompleteRegistrationSerializer(serializers.Serializer):
    """
    Serializer for creating a user account from a prequalification ID and password.
    """
    prequalification_id = serializers.IntegerField()
    password1 = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['password1'] != data['password2']:
            raise serializers.ValidationError({"password": "Passwords must match."})
        
        # Check if the prequalification record exists
        try:
            Prequalification.objects.get(pk=data['prequalification_id'])
        except Prequalification.DoesNotExist:
            raise serializers.ValidationError({"prequalification_id": "Invalid ID."})

        return data



class LoanApplicationListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing submitted loan applications.
    """
    business_name = serializers.CharField(source='funding_info.business_name', read_only=True)
    loan_amount = serializers.DecimalField(source='funding_info.loan_amount', max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = LoanApplication
        # Define the fields to show on the dashboard
        fields = [
            "id",
            "user",
            "business_name",
            "loan_amount",
            "status",
            "created_at",
        ]


class AdminLoanApplicationSerializer(serializers.ModelSerializer):
    """
    A detailed serializer for admins to view and update a full application.
    """
    funding_info = FundingInfoSerializer(read_only=True)
    company_info = CompanyInfoSerializer(read_only=True)
    financial_info = FinancialInfoSerializer(read_only=True)
    ownership_info = OwnershipInfoSerializer(read_only=True)
    document_info = DocumentInfoSerializer(read_only=True)
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = LoanApplication
        fields = '__all__'
        # Make the status field writable
        read_only_fields = [
            field.name for field in LoanApplication._meta.fields if field.name != 'status'
        ]


class UserDetailsSerializer(BaseUserDetailsSerializer):
    """
    Custom user details serializer to include the 'is_staff' flag.
    """
    is_staff = serializers.BooleanField(read_only=True)

    class Meta(BaseUserDetailsSerializer.Meta):
        fields = BaseUserDetailsSerializer.Meta.fields + ('is_staff',)