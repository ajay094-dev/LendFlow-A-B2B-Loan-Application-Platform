# loanapp/models.py

from django.db import models
from django.conf import settings

# The Main Application Model (The Central Hub)
class LoanApplication(models.Model):
    class ApplicationStatus(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        SUBMITTED = "SUBMITTED", "Submitted"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=ApplicationStatus.choices, default=ApplicationStatus.DRAFT)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Application for {self.user.username} - Status: {self.status}"

# Model for Step 1 Data
class FundingInfo(models.Model):
    application = models.OneToOneField(LoanApplication, on_delete=models.CASCADE, related_name='funding_info')
    funding_purpose = models.JSONField(default=list, null=True, blank=True)
    loan_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    business_role = models.CharField(max_length=100, null=True, blank=True)
    business_name = models.CharField(max_length=255, null=True, blank=True)
    alternate_name = models.CharField(max_length=255, null=True, blank=True)
    business_address = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    state = models.CharField(max_length=50, null=True, blank=True)
    zip_code = models.CharField(max_length=10, null=True, blank=True)
    business_phone_number = models.CharField(max_length=20, null=True, blank=True)
    is_franchise = models.BooleanField(default=False)

# Model for Step 2 Data
class CompanyInfo(models.Model):
    application = models.OneToOneField(LoanApplication, on_delete=models.CASCADE, related_name='company_info')
    legal_structure = models.CharField(max_length=50, null=True, blank=True)
    tax_id_type = models.CharField(max_length=10, null=True, blank=True)
    tax_id_number = models.CharField(max_length=20, null=True, blank=True)
    tax_id_not_available = models.BooleanField(default=False)
    industry = models.CharField(max_length=100, null=True, blank=True)
    sub_industry = models.CharField(max_length=100, null=True, blank=True)
    date_business_started = models.DateField(null=True, blank=True)
    state_of_incorporation = models.CharField(max_length=50, null=True, blank=True)

# Model for Step 3 Data
class FinancialInfo(models.Model):
    application = models.OneToOneField(LoanApplication, on_delete=models.CASCADE, related_name='financial_info')
    revenue_last_12_months = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    expenses_last_12_months = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    accepts_credit_cards = models.BooleanField(null=True)
    has_outstanding_debt = models.BooleanField(null=True)
    debt_details = models.JSONField(default=list, null=True, blank=True)

# Model for Step 4 Data
class OwnershipInfo(models.Model):
    application = models.OneToOneField(LoanApplication, on_delete=models.CASCADE, related_name='ownership_info')
    owners = models.JSONField(default=list, null=True, blank=True)

# Model for Step 5 Data
class DocumentInfo(models.Model):
    application = models.OneToOneField(LoanApplication, on_delete=models.CASCADE, related_name='document_info')
    bank_statements_ref = models.CharField(max_length=255, null=True, blank=True)
    bank_connection_ref = models.CharField(max_length=255, null=True, blank=True)

    


class Prequalification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    # --- Contact Info (Now allows null/blank) ---
    first_name = models.CharField(max_length=150, null=True, blank=True)
    last_name = models.CharField(max_length=150, null=True, blank=True)
    email = models.EmailField(unique=True, null=True, blank=True)
    phone_number = models.CharField(max_length=20, null=True, blank=True)

    # --- Loan & Business Details (Now allows null/blank where appropriate) ---
    loan_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    loan_purpose = models.CharField(max_length=100, null=True, blank=True)
    loan_term_months = models.IntegerField(null=True, blank=True)
    credit_score_range = models.CharField(max_length=50, null=True, blank=True)
    annual_revenue = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    years_in_business = models.PositiveIntegerField(null=True, blank=True)

    # --- Result Fields ---
    is_eligible = models.BooleanField(default=False)
    eligible_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    rejection_reason = models.CharField(max_length=255, blank=True, null=True)

    # --- Timestamps ---
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prequalification for {self.email}"