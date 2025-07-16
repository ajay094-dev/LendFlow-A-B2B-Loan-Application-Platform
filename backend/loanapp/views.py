# loanapp/views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import LoanDraft
from .serializers import LoanDraftSerializer

class LoanDraftAPIView(APIView):
    permission_classes = [IsAuthenticated] # Ensures only logged-in users can access this

    def get(self, request):
        """Fetch the current user's loan draft."""
        try:
            draft = LoanDraft.objects.get(user=request.user)
            serializer = LoanDraftSerializer(draft)
            return Response(serializer.data)
        except LoanDraft.DoesNotExist:
            # If no draft exists, return an empty object, which the frontend expects
            return Response({}, status=status.HTTP_200_OK)

    def post(self, request):
        """Create or update the current user's loan draft."""
        serializer = LoanDraftSerializer(data=request.data)
        if serializer.is_valid():
            # Use update_or_create to handle both new and existing drafts
            draft, created = LoanDraft.objects.update_or_create(
                user=request.user,
                defaults=serializer.validated_data
            )
            return Response(LoanDraftSerializer(draft).data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)