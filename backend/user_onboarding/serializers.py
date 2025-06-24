from rest_framework import serializers
from .models import UserProfile, SensitiveData
import re

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'id', 'first_name', 'last_name', 'email', 'phone_number',
            'street', 'city', 'state', 'zip_code',
            'form_step', 'is_completed'
        ]
        read_only_fields = ['id', 'form_step', 'is_completed']

    def validate_first_name(self, value):
        if not value.strip(): raise serializers.ValidationError("First name cannot be empty.")
        if len(value) > 100: raise serializers.ValidationError("First name is too long.")
        if not re.match(r"^[a-zA-Z\s'-]+$", value): raise serializers.ValidationError("First name contains invalid characters.")
        return value

    def validate_last_name(self, value):
        if not value.strip(): raise serializers.ValidationError("Last name cannot be empty.")
        if len(value) > 100: raise serializers.ValidationError("Last name is too long.")
        if not re.match(r"^[a-zA-Z\s'-]+$", value): raise serializers.ValidationError("Last name contains invalid characters.")
        return value

    def validate_email(self, value):
        if not value.strip(): raise serializers.ValidationError("Email cannot be empty.")
        instance_id = self.instance.id if self.instance else None
        if UserProfile.objects.filter(email=value).exclude(id=instance_id).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def validate_phone_number(self, value):
        cleaned_number = re.sub(r'\D', '', value)
        if not cleaned_number: raise serializers.ValidationError("Phone number cannot be empty.")
        if not re.match(r"^\d{10}$", cleaned_number): raise serializers.ValidationError("Phone number must be exactly 10 digits.")
        return cleaned_number

    def validate_street(self, value):
        if not value.strip(): raise serializers.ValidationError("Street address cannot be empty.")
        if len(value) > 255: raise serializers.ValidationError("Street address is too long.")
        return value

    def validate_city(self, value):
        if not value.strip(): raise serializers.ValidationError("City cannot be empty.")
        if len(value) > 100: raise serializers.ValidationError("City name is too long.")
        return value

    def validate_state(self, value):
        if not value.strip(): raise serializers.ValidationError("State cannot be empty.")
        if len(value) != 2: raise serializers.ValidationError("State must be a 2-letter code.")
        valid_states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY']
        if value.upper() not in valid_states: raise serializers.ValidationError("Invalid state code.")
        return value.upper()

    def validate_zip_code(self, value):
        if not value.strip(): raise serializers.ValidationError("Zip code cannot be empty.")
        if not re.match(r"^\d{5}(-\d{4})?$", value): raise serializers.ValidationError("Zip code must be 5 digits or 5+4 (e.g., 12345 or 12345-6789).")
        return value


class SensitiveDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = SensitiveData
        fields = ['ssn', 'dob']
        read_only_fields = ['user_profile']

    def validate_ssn(self, value):
        cleaned_ssn = re.sub(r'\D', '', value)
        if not cleaned_ssn: raise serializers.ValidationError("SSN cannot be empty.")
        if not re.match(r"^\d{9}$", cleaned_ssn): raise serializers.ValidationError("SSN must be exactly 9 digits.")
        if cleaned_ssn == '000000000': raise serializers.ValidationError("Invalid SSN.")
        return cleaned_ssn

    def validate_dob(self, value):
        if not value: raise serializers.ValidationError("Date of birth cannot be empty.")
        from datetime import date, timedelta
        today = date.today()
        dob_date = value
        min_age_date = today - timedelta(days=16 * 365.25)
        if dob_date > min_age_date: raise serializers.ValidationError("You must be at least 16 years old.")
        max_age_date = today - timedelta(days=120 * 365.25)
        if dob_date < max_age_date: raise serializers.ValidationError("Date of birth is too old.")
        return value