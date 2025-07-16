# loanapp/models.py

from django.db import models
from django.conf import settings # To link to the User model

class LoanDraft(models.Model):
    # Link to the user who owns this draft
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        primary_key=True, # Each user can only have one draft
    )

    # --- Step 1: Business Details ---
    businessName = models.CharField(max_length=255, blank=True, default='')
    structure = models.CharField(max_length=50, blank=True, default='')
    ein = models.CharField(max_length=20, blank=True, default='')
    startDate = models.DateField(null=True, blank=True)
    employees = models.PositiveIntegerField(null=True, blank=True)

    # --- Step 2: Ownership Info ---
    fullName = models.CharField(max_length=255, blank=True, default='')
    title = models.CharField(max_length=100, blank=True, default='')
    percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    ssn = models.CharField(max_length=20, blank=True, default='') # Encrypt this in a real app!
    dob = models.DateField(null=True, blank=True)
    address = models.CharField(max_length=255, blank=True, default='')

    # --- Step 3: Financial Info ---
    revenue = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    netProfit = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    debt = models.TextField(blank=True, default='')
    
    # --- Step 4: Document Uploads (stores file IDs/paths) ---
    businessTaxId = models.CharField(max_length=100, blank=True, default='')
    bankStatementsId = models.CharField(max_length=100, blank=True, default='')
    articlesId = models.CharField(max_length=100, blank=True, default='')
    ownerPhotoId = models.CharField(max_length=100, blank=True, default='')

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Draft for {self.user.username}"