import { sendVerificationEmail, sendPasswordResetEmail } from './lib/email';

async function testEmailDelivery() {
  console.log('Testing Email Service Integration...\n');
  
  const testEmail = 'test@example.com';
  const testToken = 'test-token-123456';
  
  console.log('1. Testing Verification Email...');
  try {
    await sendVerificationEmail(testEmail, testToken);
    console.log('✓ Verification email sent successfully (or would be sent in production)\n');
  } catch (error) {
    console.error('✗ Failed to send verification email:', error);
  }
  
  console.log('2. Testing Password Reset Email...');
  try {
    await sendPasswordResetEmail(testEmail, testToken);
    console.log('✓ Password reset email sent successfully (or would be sent in production)\n');
  } catch (error) {
    console.error('✗ Failed to send password reset email:', error);
  }
  
  console.log('Email service integration test completed.');
  console.log('\nNOTE: If RESEND_API_KEY is not configured, emails will be logged to console instead of being sent.');
  console.log('To actually send emails, configure RESEND_API_KEY in .env file.');
}

testEmailDelivery().catch(console.error);
