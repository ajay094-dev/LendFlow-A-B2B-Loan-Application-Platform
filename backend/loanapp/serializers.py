# loanapp/serializers.py

from rest_framework import serializers
from .models import LoanDraft

class LoanDraftSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoanDraft
        # Exclude user and timestamps, as they are handled automatically
        exclude = ('user', 'created_at', 'updated_at')