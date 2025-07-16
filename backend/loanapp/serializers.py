# loanapp/serializers.py

from rest_framework import serializers
from .models import LoanDraft

class LoanDraftSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoanDraft
        # Exclude user and timestamps, as they are handled automatically
        exclude = ('user', 'created_at', 'updated_at')

    def to_internal_value(self, data):
        """
        Convert any empty strings "" to None (null) before validation.
        """
        for key, value in data.items():
            if value == "":
                data[key] = None
        return super().to_internal_value(data)