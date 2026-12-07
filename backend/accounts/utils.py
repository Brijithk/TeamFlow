from django.core.mail import send_mail
from django.conf import settings
from django.urls import reverse


def send_employee_activation_email(user, activation):
    activation_url = (
        f"http://localhost:5173/activate-account/{activation.token}/"
    )

    subject = "Activate your TeamFlow account"

    message = f"""
Hello {user.username},

Your TeamFlow account has been created.

Click the link below to activate your account and set your password:

{activation_url}

This link expires in 24 hours.

If you did not expect this email, please ignore it.

TeamFlow Team
"""

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )