from rest_framework import serializers
from .models import (
    Organization,
    OrganizationInvitation,
    OrganizationMembership,
    User,
    EmployeeActivation
)
from django.db import transaction
from django.utils.text import slugify
from datetime import timedelta
from django.utils import timezone
from .utils import send_employee_activation_email

class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']

    @transaction.atomic
    def create(self, validated_data):

        # 1. Create user account
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            role=User.Role.TEAM_LEAD
        )

        # 2. Generate personal workspace name
        organization_name = f"{user.username}'s Workspace"

        base_slug = slugify(organization_name)
        slug = base_slug
        counter = 1

        # 3. Ensure workspace slug is unique
        while Organization.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1

        # 4. Create personal organization
        organization = Organization.objects.create(
            name=organization_name,
            slug=slug,
            created_by=user
        )

        # 5. Make user the organization admin
        OrganizationMembership.objects.create(
            organization=organization,
            user=user,
            role=OrganizationMembership.Role.ADMIN
        )

        return user

    def validate_email(self, email):
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                "This email address is already registered."
            )

        return email


class EmployeeListSerializer(serializers.ModelSerializer):

    account_status = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'account_status'
        ]

    def get_account_status(self, obj):

        if obj.is_active:
            return "ACTIVE"

        if EmployeeActivation.objects.filter(user=obj).exists():
            return "PENDING_ACTIVATION"

        return "DEACTIVATED"


class CreateEmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
        read_only_fields = ['id']

    @transaction.atomic
    def create(self, validated_data):
        admin = self.context['request'].user

        organization_membership = OrganizationMembership.objects.filter(
            user=admin,
            role=OrganizationMembership.Role.ADMIN
        ).first()

        if not organization_membership:
            raise serializers.ValidationError(
                "You don't have an organization to add employees to."
            )

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            role=User.Role.EMPLOYEE,
            team_lead=admin,
            is_active=False
        )

        OrganizationMembership.objects.create(
            organization=organization_membership.organization,
            user=user,
            role=OrganizationMembership.Role.MEMBER
        )

        activation = EmployeeActivation.objects.create(
            user=user,
            expires_at=timezone.now() + timedelta(days=1)
        )

        send_employee_activation_email(user, activation)

        return user

class ActivateEmployeeSerializer(serializers.Serializer):
    token = serializers.UUIDField()
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def validate(self, attrs):
        try:
            activation = EmployeeActivation.objects.select_related(
                "user"
            ).get(token=attrs["token"])
        except EmployeeActivation.DoesNotExist:
            raise serializers.ValidationError(
                "Invalid activation link."
            )

        if activation.expires_at <= timezone.now():
            raise serializers.ValidationError(
                "This activation link has expired."
            )

        if activation.user.is_active:
            raise serializers.ValidationError(
                "This account is already activated."
            )

        attrs["activation"] = activation
        return attrs

    def save(self):
        activation = self.validated_data["activation"]
        user = activation.user

        user.set_password(self.validated_data["password"])
        user.is_active = True
        user.save(update_fields=["password", "is_active"])

        activation.delete()

        return user

class OrganizationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Organization
        fields = ['id', 'name', 'slug', 'created_at']
        read_only_fields = ['id', 'slug', 'created_at']



class MyOrganizationSerializer(serializers.ModelSerializer):

    role = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = ['id', 'name', 'slug', 'role', 'created_at']

    def get_role(self, obj):
        user = self.context['request'].user

        membership = obj.memberships.filter(user=user).first()

        return membership.role if membership else None


class OrganizationInvitationSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrganizationInvitation
        fields = [
            'id',
            'organization',
            'email',
            'token',
            'status',
            'expires_at',
            'created_at'
        ]

        read_only_fields = fields


class OrganizationMemberSearchSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email"]
   