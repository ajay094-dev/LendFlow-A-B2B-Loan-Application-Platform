# web-form-autosave/backend/user_onboarding/tests.py
import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from datetime import date, timedelta
import re

from user_onboarding.models import UserProfile, SensitiveData
from user_onboarding.serializers import UserProfileSerializer, SensitiveDataSerializer

import factory

class UserProfileFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = UserProfile

    first_name = factory.Faker('first_name')
    last_name = factory.Faker('last_name')
    email = factory.Sequence(lambda n: f'testuser{n}@example.com')
    phone_number = factory.Faker('numerify', text='##########') # 10 digits
    street = factory.Faker('street_address')
    city = factory.Faker('city')
    state = factory.Faker('state_abbr') # e.g., 'CA'
    zip_code = factory.Faker('postcode') # e.g., '12345'


class SensitiveDataFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SensitiveData

    user_profile = factory.SubFactory(UserProfileFactory)
    # SSN as 9 digits, will be encrypted by model field
    ssn = factory.Faker('numerify', text='#########')
    dob = factory.Faker('date_of_birth', minimum_age=20, maximum_age=60)


# --- MODEL TESTS ---
@pytest.mark.django_db
def test_user_profile_creation():
    profile = UserProfile.objects.create(
        first_name="Jane",
        last_name="Doe",
        email="jane.doe@example.com",
        phone_number="1234567890",
        street="123 Main St",
        city="Anytown",
        state="CA",
        zip_code="90210"
    )
    assert UserProfile.objects.count() == 1
    assert profile.first_name == "Jane"
    assert profile.form_step == 1 # Default value

@pytest.mark.django_db
def test_sensitive_data_creation_and_encryption():
    profile = UserProfileFactory() # Use factory to create a profile
    ssn_raw = "123456789"
    dob_raw = date(1990, 5, 15)

    sensitive_data = SensitiveData.objects.create(
        user_profile=profile,
        ssn=ssn_raw,
        dob=dob_raw
    )

    assert SensitiveData.objects.count() == 1
    # Check that the raw SSN and DOB can be retrieved correctly
    assert sensitive_data.ssn == ssn_raw
    assert sensitive_data.dob == dob_raw

# --- SERIALIZER TESTS ---

# Fixture for a valid user profile data dictionary
@pytest.fixture
def valid_user_profile_data():
    return {
        "first_name": "John", "last_name": "Smith", "email": "john.smith@example.com",
        "phone_number": "9876543210", "street": "456 Elm St", "city": "Metropolis",
        "state": "NY", "zip_code": "10001"
    }

# Fixture for valid sensitive data dictionary
@pytest.fixture
def valid_sensitive_data():
    return {
        "ssn": "111223333",
        "dob": "1995-07-20"
    }

@pytest.mark.django_db
def test_user_profile_serializer_valid(valid_user_profile_data):
    serializer = UserProfileSerializer(data=valid_user_profile_data)
    assert serializer.is_valid(raise_exception=True)
    user_profile = serializer.save()
    assert user_profile.email == valid_user_profile_data['email']

@pytest.mark.django_db
def test_user_profile_serializer_invalid_email_format(valid_user_profile_data):
    data = valid_user_profile_data.copy()
    data['email'] = 'invalid-email'
    serializer = UserProfileSerializer(data=data)
    assert not serializer.is_valid()
    assert 'email' in serializer.errors

@pytest.mark.django_db
def test_user_profile_serializer_duplicate_email(valid_user_profile_data):
    UserProfileFactory(email='existing@example.com') # Create an existing user
    data = valid_user_profile_data.copy()
    data['email'] = 'existing@example.com' # Try to use existing email
    serializer = UserProfileSerializer(data=data)
    assert not serializer.is_valid()
    assert 'email' in serializer.errors

@pytest.mark.django_db
def test_user_profile_serializer_invalid_phone_number(valid_user_profile_data):
    data = valid_user_profile_data.copy()
    data['phone_number'] = '123' # Too short
    serializer = UserProfileSerializer(data=data)
    assert not serializer.is_valid()
    assert 'phone_number' in serializer.errors
    assert "Phone number must be exactly 10 digits." in serializer.errors['phone_number']

@pytest.mark.django_db
def test_sensitive_data_serializer_valid(valid_sensitive_data):
    serializer = SensitiveDataSerializer(data=valid_sensitive_data)
    assert serializer.is_valid(raise_exception=True)

@pytest.mark.django_db
def test_sensitive_data_serializer_invalid_ssn_length(valid_sensitive_data):
    data = valid_sensitive_data.copy()
    data['ssn'] = '123'
    serializer = SensitiveDataSerializer(data=data)
    assert not serializer.is_valid()
    assert 'ssn' in serializer.errors
    assert "SSN must be exactly 9 digits." in serializer.errors['ssn']

@pytest.mark.django_db
def test_sensitive_data_serializer_invalid_ssn_all_zeros(valid_sensitive_data):
    data = valid_sensitive_data.copy()
    data['ssn'] = '000000000'
    serializer = SensitiveDataSerializer(data=data)
    assert not serializer.is_valid()
    assert 'ssn' in serializer.errors
    assert "Invalid SSN." in serializer.errors['ssn']

@pytest.mark.django_db
def test_sensitive_data_serializer_invalid_dob_age(valid_sensitive_data):
    data = valid_sensitive_data.copy()
    today = date.today()
    # Test age less than 16
    data['dob'] = (today - timedelta(days=15*365)).strftime('%Y-%m-%d')
    serializer = SensitiveDataSerializer(data=data)
    assert not serializer.is_valid()
    assert 'dob' in serializer.errors
    assert "You must be at least 16 years old." in serializer.errors['dob']

    # Test age too old (over 120)
    data['dob'] = (today - timedelta(days=121*365)).strftime('%Y-%m-%d')
    serializer = SensitiveDataSerializer(data=data)
    assert not serializer.is_valid()
    assert 'dob' in serializer.errors
    assert "Date of birth is too old." in serializer.errors['dob']


# --- API VIEW TESTS ---

@pytest.fixture
def api_client():
    return APIClient()

@pytest.mark.django_db
def test_step1_create_user_profile_view_success(api_client, valid_user_profile_data):
    url = reverse('onboarding_step1_create')
    response = api_client.post(url, valid_user_profile_data, format='json')
    assert response.status_code == status.HTTP_201_CREATED
    assert UserProfile.objects.count() == 1
    assert UserProfile.objects.first().email == valid_user_profile_data['email']
    assert response.data['form_step'] == 1

@pytest.mark.django_db
def test_step1_patch_user_profile_view_success(api_client):
    profile = UserProfileFactory(first_name="Old Name")
    url = reverse('onboarding_step1_update', kwargs={'pk': profile.pk})
    data = {'first_name': 'New Name'}
    response = api_client.patch(url, data, format='json')
    assert response.status_code == status.HTTP_200_OK
    profile.refresh_from_db()
    assert profile.first_name == "New Name"

@pytest.mark.django_db
def test_step1_create_user_profile_view_invalid_data(api_client, valid_user_profile_data):
    url = reverse('onboarding_step1_create')
    invalid_data = valid_user_profile_data.copy()
    invalid_data['email'] = 'bad-email'
    response = api_client.post(url, invalid_data, format='json')
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert 'email' in response.data

@pytest.mark.django_db
def test_step2_post_sensitive_data_view_success(api_client, valid_sensitive_data):
    profile = UserProfileFactory()
    url = reverse('onboarding_step2', kwargs={'pk': profile.pk})
    response = api_client.post(url, valid_sensitive_data, format='json')
    assert response.status_code == status.HTTP_200_OK
    assert SensitiveData.objects.count() == 1
    profile.refresh_from_db()
    assert profile.form_step == 2
    # Verify sensitive data is linked and correct (after decryption)
    assert profile.sensitive_data.ssn == valid_sensitive_data['ssn']

@pytest.mark.django_db
def test_step2_post_sensitive_data_view_invalid_profile(api_client, valid_sensitive_data):
    url = reverse('onboarding_step2', kwargs={'pk': 999}) # Non-existent PK
    response = api_client.post(url, valid_sensitive_data, format='json')
    assert response.status_code == status.HTTP_404_NOT_FOUND

@pytest.mark.django_db
def test_step2_post_sensitive_data_view_invalid_data(api_client, valid_sensitive_data):
    profile = UserProfileFactory()
    url = reverse('onboarding_step2', kwargs={'pk': profile.pk})
    invalid_data = valid_sensitive_data.copy()
    invalid_data['ssn'] = '123' # Invalid SSN
    response = api_client.post(url, invalid_data, format='json')
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert 'ssn' in response.data

@pytest.mark.django_db
def test_submit_view_success(api_client):
    profile = UserProfileFactory()
    # Create sensitive data for the profile first, as it's required for submission
    SensitiveDataFactory(user_profile=profile)
    url = reverse('onboarding_submit', kwargs={'pk': profile.pk})
    response = api_client.post(url, format='json')
    assert response.status_code == status.HTTP_200_OK
    profile.refresh_from_db()
    assert profile.is_completed is True
    assert profile.form_step == 3
    assert response.data['message'] == "Data submitted successfully!"

@pytest.mark.django_db
def test_submit_view_no_sensitive_data(api_client):
    profile = UserProfileFactory() # Profile exists, but no sensitive data yet
    url = reverse('onboarding_submit', kwargs={'pk': profile.pk})
    response = api_client.post(url, format='json')
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "Sensitive data not provided yet." in response.data['detail']

@pytest.mark.django_db
def test_full_user_profile_detail_view(api_client):
    profile = UserProfileFactory(email="full@example.com")
    SensitiveDataFactory(user_profile=profile, ssn="999887777", dob=date(1985, 1, 1))

    url = reverse('full_profile_detail', kwargs={'pk': profile.pk})
    response = api_client.get(url, format='json')

    assert response.status_code == status.HTTP_200_OK
    assert response.data['email'] == "full@example.com"
    assert response.data['sensitive_info']['ssn'] == "***-**-7777" # Check masked SSN
    assert response.data['sensitive_info']['dob'] == "1985-01-01" # Check DOB format