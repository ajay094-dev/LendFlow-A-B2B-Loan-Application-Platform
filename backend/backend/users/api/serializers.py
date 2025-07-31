from rest_framework import serializers
from dj_rest_auth.serializers import UserDetailsSerializer as BaseUserDetailsSerializer
from backend.users.models import User

# Add this new class
class UserDetailsSerializer(BaseUserDetailsSerializer):
    """
    Custom user details serializer to include the 'is_staff' flag.
    """
    is_staff = serializers.BooleanField(read_only=True)

    class Meta(BaseUserDetailsSerializer.Meta):
        fields = BaseUserDetailsSerializer.Meta.fields + ('is_staff',)


class UserSerializer(serializers.ModelSerializer[User]):
    class Meta:
        model = User
        fields = ["username", "name", "url"]

        extra_kwargs = {
            "url": {"view_name": "api:user-detail", "lookup_field": "username"},
        }
