import logging
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import BackgroundTasks
from app.config import settings

logger = logging.getLogger("homeconnect.email")

def send_email_sync(to_email: str, subject: str, html_content: str):
    """
    Synchronous email sending logic. Should run inside a background task or thread.
    """
    if settings.DEVELOPMENT_MODE or not settings.SMTP_HOST:
        logger.info(f"--- DEVELOPMENT EMAIL SENT ---")
        logger.info(f"To: {to_email}")
        logger.info(f"Subject: {subject}")
        logger.info(f"Content:\n{html_content}")
        logger.info(f"------------------------------")
        return

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
        msg["To"] = to_email

        part = MIMEText(html_content, "html")
        msg.attach(part)

        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
        server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        
        server.sendmail(settings.SMTP_FROM_EMAIL, to_email, msg.as_string())
        server.quit()
        logger.info(f"Email sent successfully to {to_email}")
    except Exception as e:
        logger.error(f"Error sending email to {to_email}: {e}")

def send_email(background_tasks: BackgroundTasks, to_email: str, subject: str, html_content: str):
    """
    Queues the email sending operation as a background task.
    """
    background_tasks.add_task(send_email_sync, to_email, subject, html_content)

def send_welcome_email(background_tasks: BackgroundTasks, to_email: str, name: str):
    subject = "Welcome to HomeConnect!"
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #10B981;">Welcome to HomeConnect, {name}!</h2>
                <p>Thank you for registering on our platform. HomeConnect is designed to make listing and searching rental properties simple and secure.</p>
                <p>If you have any questions or need support, feel free to reply to this email.</p>
                <br/>
                <p>Best regards,</p>
                <p><strong>The HomeConnect Team</strong></p>
            </div>
        </body>
    </html>
    """
    send_email(background_tasks, to_email, subject, html_content)

def send_reset_password_email(background_tasks: BackgroundTasks, to_email: str, name: str, reset_token: str):
    subject = "Reset Your HomeConnect Password"
    # In a real setup, we point to the frontend routing page
    reset_link = f"http://localhost:5173/reset-password?token={reset_token}"
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #3B82F6;">Reset Your Password</h2>
                <p>Hello {name},</p>
                <p>We received a request to reset your password. Click the button below to set a new password. This link is valid for 15 minutes.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{reset_link}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
                </div>
                <p>If the button doesn't work, copy and paste this link in your browser:</p>
                <p><a href="{reset_link}">{reset_link}</a></p>
                <p>If you did not request a password reset, you can safely ignore this email.</p>
                <br/>
                <p>Best regards,</p>
                <p><strong>The HomeConnect Team</strong></p>
            </div>
        </body>
    </html>
    """
    send_email(background_tasks, to_email, subject, html_content)

def send_inquiry_email(background_tasks: BackgroundTasks, landlord_email: str, landlord_name: str, tenant_name: str, tenant_email: str, tenant_phone: str, property_title: str, message: str):
    subject = f"New Inquiry for your property: {property_title}"
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #10B981;">New Property Inquiry!</h2>
                <p>Hello {landlord_name},</p>
                <p>A tenant is interested in your property <strong>{property_title}</strong>.</p>
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; border-left: 4px solid #10B981; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0;"><strong>Tenant Details:</strong></p>
                    <p style="margin: 0 0 5px 0;">Name: {tenant_name}</p>
                    <p style="margin: 0 0 5px 0;">Email: <a href="mailto:{tenant_email}">{tenant_email}</a></p>
                    <p style="margin: 0 0 10px 0;">Phone: {tenant_phone}</p>
                    <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 10px 0;"/>
                    <p style="margin: 0;"><strong>Message:</strong></p>
                    <p style="margin: 5px 0 0 0; font-style: italic;">"{message}"</p>
                </div>
                <p>Please contact the tenant directly to proceed.</p>
                <br/>
                <p>Best regards,</p>
                <p><strong>The HomeConnect Team</strong></p>
            </div>
        </body>
    </html>
    """
    send_email(background_tasks, landlord_email, subject, html_content)
