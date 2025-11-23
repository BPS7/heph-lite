import { test, expect, Page, APIResponse } from '@playwright/test';

const LOGIN_URL = '/login'; // Assuming the login page is at /login
const POST_LOGIN_URL = '/dashboard'; // Assuming successful login redirects to /dashboard
const ACCOUNT_LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes in milliseconds

test.describe('Login Functionality', () => {

  // Before each test, navigate to the login page
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
  });

  test('TC_LOGIN_001: Successful Login', async ({ page, request }) => {
    // Mock the API response for successful login
    const mockResponse = { token: 'valid_token' };
    let apiResponse: APIResponse;

    await page.route('/api/login', async (route) => {
        const req = route.request();
        const body = await req.postDataJSON();
        if (body.username === 'valid_user' && body.password === 'valid_password'){
          apiResponse = await request.post('/api/login', {
              data: { username: 'valid_user', password: 'valid_password' }
          });
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockResponse),
          });
        } else {
          await route.continue();
        }
    });

    // 1. Navigate to the login page (handled in beforeEach)
    // 2. Enter the valid username
    await page.fill('#username', 'valid_user');
    // 3. Enter the valid password
    await page.fill('#password', 'valid_password');
    // 4. Click the login button
    await page.click('#login-btn');

    // Expected Results:
    // * The system returns a 200 OK response with a valid token
    expect(apiResponse.status()).toBe(200);
    const responseBody = await apiResponse.json();
    expect(responseBody).toEqual(mockResponse);

    // * The user is redirected to the appropriate post-login page
    await expect(page).toHaveURL(POST_LOGIN_URL);

    // * The error message is not displayed.
    await expect(page.locator('#error-msg')).not.toBeVisible();
  });

  test('TC_LOGIN_002: Account Lockout after 3 Failed Attempts', async ({ page, request }) => {
      let unauthorizedCount = 0;

      await page.route('/api/login', async (route) => {
          const req = route.request();
          const body = await req.postDataJSON();
          if (body.username === 'valid_user' && body.password === 'wrong_password' && unauthorizedCount < 3){
              await route.fulfill({
                status: 401,
                contentType: 'application/json',
                body: JSON.stringify({ error: "Invalid credentials" }),
              });
              unauthorizedCount++;
          } else if (body.username === 'valid_user' && unauthorizedCount >= 3){
              await route.fulfill({
                status: 403,
                contentType: 'application/json',
                body: JSON.stringify({ error: "Account locked" }),
              });
          }
          else {
            await route.continue();
          }
      });

      const invalidCredentialsMessage = "Invalid credentials";
      const accountLockedMessage = "Account locked";

      // Failed Login Attempts 1, 2, and 3
      for (let i = 0; i < 3; i++) {
        // 1. Navigate to the login page (handled in beforeEach)
        // 2. Enter the valid username
        await page.fill('#username', 'valid_user');
        // 3. Enter an incorrect password
        await page.fill('#password', 'wrong_password');
        // 4. Click the login button
        await page.click('#login-btn');

        // 5. Verify 401 error and error message
        await expect(page.locator('#error-msg')).toHaveText(invalidCredentialsMessage);
      }

      // Locked Account Attempt
      // 7. Enter the valid username
      await page.fill('#username', 'valid_user');
      // 8. Enter a password (correct or incorrect - shouldn't matter)
      await page.fill('#password', 'wrong_password');
      // 9. Click the login button
      await page.click('#login-btn');

      // Expected Result: 403 Forbidden and Account Locked message
      await expect(page.locator('#error-msg')).toHaveText(accountLockedMessage);
  });

  test('TC_LOGIN_003: Invalid Username', async ({ page, request }) => {

    await page.route('/api/login', async (route) => {
        const req = route.request();
        const body = await req.postDataJSON();
        if (body.username === 'invalid_user'){
          await route.fulfill({
            status: 401,
            contentType: 'application/json',
            body: JSON.stringify({ error: "Invalid credentials" }),
          });
        } else {
          await route.continue();
        }
    });
    // 1. Navigate to the login page (handled in beforeEach)
    // 2. Enter an invalid username
    await page.fill('#username', 'invalid_user');
    // 3. Enter any password
    await page.fill('#password', 'any_password');
    // 4. Click the login button
    await page.click('#login-btn');

    // Expected Result: 401 Unauthorized and "Invalid credentials" message
    await expect(page.locator('#error-msg')).toHaveText('Invalid credentials');
  });

  test('TC_LOGIN_004: Account Unlock after Timeout', async ({ page, request }) => {

      // Mock the API responses
      let locked = true;
      await page.route('/api/login', async (route) => {
          const req = route.request();
          const body = await req.postDataJSON();
          if (body.username === 'valid_user') {
              if (locked) {
                  // Initially locked
                  await route.fulfill({
                      status: 403,
                      contentType: 'application/json',
                      body: JSON.stringify({ error: 'Account locked' }),
                  });
              } else {
                  // After timeout, successful login
                  await route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify({ token: 'valid_token' }),
                  });
              }
          } else {
              await route.continue();
          }
      });

      // Initial locked state check (optional, but good for verification)
      await page.fill('#username', 'valid_user');
      await page.fill('#password', 'valid_password');
      await page.click('#login-btn');
      await expect(page.locator('#error-msg')).toHaveText('Account locked');

      // 1. Wait for the lockout duration
      await page.waitForTimeout(ACCOUNT_LOCKOUT_DURATION_MS + 1000); // Add a buffer for clock drift

      locked = false; // unlock it for the second time
      await page.goto(LOGIN_URL); // Ensure page is reloaded after timeout
      // 2. Navigate to the login page
      // 3. Enter the valid username
      await page.fill('#username', 'valid_user');
      // 4. Enter the valid password
      await page.fill('#password', 'valid_password');
      // 5. Click the login button
      await page.click('#login-btn');

      // Expected Result:
      // * 200 OK response with a valid token
      // * User is redirected to the post-login page
      await expect(page).toHaveURL(POST_LOGIN_URL);
      // * Error message is not displayed
      await expect(page.locator('#error-msg')).not.toBeVisible();
  });
});