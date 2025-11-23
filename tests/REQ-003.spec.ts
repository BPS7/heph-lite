import { test, expect, Page } from '@playwright/test';

// Helper for random data
const randomString = () => Math.random().toString(36).substring(7);
const randomEmail = () => `user_${randomString()}@example.com`;

const PASSWORD_RESET_PAGE_URL = '/reset-password'; // Assuming the reset password page URL
const LOGIN_PAGE_URL = '/login'; //Assuming the login page URL

// Helper function to generate a random email address
function generateRandomEmail(): string {
  const email = randomEmail();
  return email;
}

// Helper function to navigate to the password reset page
async function navigateToPasswordResetPage(page: Page) {
  await page.goto(PASSWORD_RESET_PAGE_URL);
}

// Helper function to request password reset
async function requestPasswordReset(page: Page, email: string) {
  await page.locator('#email').fill(email); // Assuming the email input field has id 'email'
  await page.locator('#reset-password-btn').click(); // Assuming the reset button has id 'reset-password-btn'
}

// Helper function to wait for a specified time in milliseconds
async function waitFor(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

test.describe('Password Reset Functionality', () => {

  test('TC_RESET_001: Successful Password Reset Request', async ({ page, context }) => {
    // Mock the email sending service.  In reality, you'd check a test email inbox.
    const testEmail = generateRandomEmail();

    await page.route('**/api/reset-password', async (route) => {
      const request = route.request();
      const postData = JSON.parse(request.postData() as string);

      if (postData.email === testEmail) {
        // Simulate successful email send, but don't actually send anything.
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Password reset email sent' }),
        });
      } else {
        // Handle other scenarios like invalid emails for completeness
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Invalid email address' }),
        });
      }
    });


    // 1. Navigate to the password reset page.
    await navigateToPasswordResetPage(page);

    // 2. Enter the registered user's email address.
    await requestPasswordReset(page, testEmail);

    //3. Assert that email was "sent". (In a real implementation we check the mailbox using a test email service)
    // Replace with real email checking logic if possible
    await expect(page.locator('#success-message')).toContainText('If an account exists with this email, a password reset link has been sent.'); // Assumed success message ID.

  });

  test('TC_RESET_002: Password Reset Link Expiry', async ({ page, context }) => {

    const testEmail = generateRandomEmail();
    let resetLink = '';

    // Mock the reset password request and return a fake reset link
    await page.route('**/api/reset-password', async (route) => {
      const request = route.request();
      const postData = JSON.parse(request.postData() as string);

      if (postData.email === testEmail) {
        // Simulate successful email send, and return a fake reset link.
        resetLink = `/reset-password/token/${testEmail}/1234567890`; // hardcoded token for simplicity
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Password reset email sent' }),
        });
      } else {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Invalid email address' }),
        });
      }
    });

    // Mock the reset password link endpoint
    await page.route(`**/reset-password/token/${testEmail}/1234567890`, async (route) => {
      //Simulate an expired token
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Password reset link expired or is invalid.' }),
      });
    });

    // 1. Navigate to the password reset page.
    await navigateToPasswordResetPage(page);

    // 2. Request a password reset.
    await requestPasswordReset(page, testEmail);

    //Wait for 24 hours and 1 minute. Playwright runs tests fast, so let's just simulate the expiry of the token without actually waiting.
    //await waitFor(24 * 60 * 60 * 1000 + 60000);  //24 hrs 1 minute.

    // 3. Click the password reset link.
    await page.goto(resetLink);

    // 4. Verify that the user is redirected to an error page.
    await expect(page.locator('#error-msg')).toContainText('Password reset link expired or is invalid.'); // Assumed error message ID.
  });

  test('TC_RESET_003: Invalid Email Address Password Reset Request', async ({ page, context }) => {

    const invalidEmail = 'invalid_email';

    // Mock the reset password request
    await page.route('**/api/reset-password', async (route) => {
      const request = route.request();
      const postData = JSON.parse(request.postData() as string);

      if (postData.email === invalidEmail) {
        // Simulate invalid email and return an error.
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Invalid email address format' }),
        });
      } else {
        route.continue();
      }
    });

    // 1. Navigate to the password reset page.
    await navigateToPasswordResetPage(page);

    // 2. Enter an invalid email address.
    await requestPasswordReset(page, invalidEmail);

    // 3. Verify that an error message is displayed.
    await expect(page.locator('#error-msg')).toContainText('Invalid email address format'); // Assumed error message ID.

  });

  test('TC_RESET_004: Password Reset Request for Non-Existent User', async ({ page, context }) => {
    const nonExistentEmail = generateRandomEmail();

    // Mock the reset password request
    await page.route('**/api/reset-password', async (route) => {
      const request = route.request();
      const postData = JSON.parse(request.postData() as string);

      if (postData.email === nonExistentEmail) {
        // Simulate no user and return a generic message.
        await route.fulfill({
          status: 200, // Important: Return 200 to avoid revealing information
          contentType: 'application/json',
          body: JSON.stringify({ message: 'If an account exists with this email, a password reset link has been sent.' }),
        });
      } else {
        route.continue();
      }
    });

    // 1. Navigate to the password reset page.
    await navigateToPasswordResetPage(page);

    // 2. Enter an email address that is not associated with any user account.
    await requestPasswordReset(page, nonExistentEmail);

    // 3. Verify that a generic message is displayed.
    await expect(page.locator('#success-message')).toContainText('If an account exists with this email, a password reset link has been sent.'); // Assumed success message ID.

  });
});