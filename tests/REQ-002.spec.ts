import { test, expect } from '@playwright/test';

const baseURL = 'http://localhost:3000'; // Replace with your app's URL

test.describe('Password Change Functionality', () => {
  // Mock user credentials
  const username = 'testuser';
  const password = 'OldPassword123';
  const newValidPassword = 'Password123!';
  const tooShortPassword = 'Pass1';
  const noUppercasePassword = 'password12';
  const noNumberPassword = 'PasswordAA';

  // Mock the login API response.  In a real test, you'd likely have a proper setup to log in.
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/login', async (route) => {
      const json = { token: 'mocked_token' };
      await route.fulfill({ json });
    });
    // Assume we navigate to the password change page after a successful login
    await page.goto(`${baseURL}/profile/change-password`); // Replace with the actual URL to your password change page
  });

  test('TC_PWD_001 Successful Password Change', async ({ page }) => {
    // Step 2: Enter the current password
    await page.fill('#current-password', password);

    // Step 3: Enter a new password
    await page.fill('#new-password', newValidPassword);

    // Step 4: Confirm the new password
    await page.fill('#confirm-password', newValidPassword);

    // Step 5: Click the "Change Password" button
    await page.click('#change-password-button');

    // Expected Result 1: Success message displayed.  Assume a success message element exists.
    await expect(page.locator('#success-message')).toContainText('Password changed successfully');

    // Simulate logging out and logging in with the new password to verify the change.
    await page.goto(`${baseURL}/logout`); // Replace with your actual logout URL

    // Mock the login API response for the new password.  Again, this would ideally be setup properly
    await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === newValidPassword) {
        const json = { token: 'new_mocked_token' };
        await route.fulfill({ json });
      } else {
        await route.abort(); // Simulate failed login
      }
    });

    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', newValidPassword);
    await page.click('#login-btn');
    await expect(page.locator('#welcome-message')).toContainText('Welcome'); // Check for successful login

    //Try logging in with the old password, and expect failure
    await page.route('**/api/login', async (route) => {
        const req = route.request();
        const body = await req.postDataJSON();
        if (body.username === username && body.password === password) {
          const json = { error: "Invalid Credentials" };
          await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify(json) });
        } else {
          await route.abort(); // Simulate failed login
        }
      });
    
    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('#login-btn');
    await expect(page.locator('#error-msg')).toContainText('Invalid credentials'); // Check for failed login
  });


  test('TC_PWD_002 Password Change with Invalid New Password (Too Short)', async ({ page }) => {
    // Step 2: Enter the current password
    await page.fill('#current-password', password);

    // Step 3: Enter an invalid new password (too short)
    await page.fill('#new-password', tooShortPassword);

    // Step 4: Confirm the invalid new password
    await page.fill('#confirm-password', tooShortPassword);

    // Step 5: Click the "Change Password" button
    await page.click('#change-password-button');

    // Expected Result 1: Error message is displayed.
    await expect(page.locator('#error-message')).toContainText('Password must be at least 8 characters long, contain at least one uppercase character, and one number.');

    // The old password should still work. Simulate logging out and logging in with the old password to verify.
    await page.goto(`${baseURL}/logout`); // Replace with your actual logout URL

    // Mock the login API response
    await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === password) {
        const json = { token: 'mocked_token' };
        await route.fulfill({ json });
      } else {
        await route.abort(); // Simulate failed login
      }
    });

    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('#login-btn');
    await expect(page.locator('#welcome-message')).toContainText('Welcome'); // Check for successful login

     // Try logging in with the invalid new password, and expect failure.
     await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === tooShortPassword) {
        const json = { error: "Invalid Credentials" };
        await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify(json) });
      } else {
        await route.abort(); // Simulate failed login
      }
    });
    
    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', tooShortPassword);
    await page.click('#login-btn');
    await expect(page.locator('#error-msg')).toContainText('Invalid credentials'); // Check for failed login
  });

  test('TC_PWD_003 Password Change with Invalid New Password (No Uppercase)', async ({ page }) => {
    // Step 2: Enter the current password
    await page.fill('#current-password', password);

    // Step 3: Enter an invalid new password (no uppercase)
    await page.fill('#new-password', noUppercasePassword);

    // Step 4: Confirm the invalid new password
    await page.fill('#confirm-password', noUppercasePassword);

    // Step 5: Click the "Change Password" button
    await page.click('#change-password-button');

    // Expected Result 1: Error message is displayed.
    await expect(page.locator('#error-message')).toContainText('Password must be at least 8 characters long, contain at least one uppercase character, and one number.');

    // The old password should still work. Simulate logging out and logging in with the old password to verify.
    await page.goto(`${baseURL}/logout`); // Replace with your actual logout URL

    // Mock the login API response
    await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === password) {
        const json = { token: 'mocked_token' };
        await route.fulfill({ json });
      } else {
        await route.abort(); // Simulate failed login
      }
    });

    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('#login-btn');
    await expect(page.locator('#welcome-message')).toContainText('Welcome'); // Check for successful login

     // Try logging in with the invalid new password, and expect failure.
     await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === noUppercasePassword) {
        const json = { error: "Invalid Credentials" };
        await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify(json) });
      } else {
        await route.abort(); // Simulate failed login
      }
    });
    
    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', noUppercasePassword);
    await page.click('#login-btn');
    await expect(page.locator('#error-msg')).toContainText('Invalid credentials'); // Check for failed login
  });

  test('TC_PWD_004 Password Change with Invalid New Password (No Number)', async ({ page }) => {
    // Step 2: Enter the current password
    await page.fill('#current-password', password);

    // Step 3: Enter an invalid new password (no number)
    await page.fill('#new-password', noNumberPassword);

    // Step 4: Confirm the invalid new password
    await page.fill('#confirm-password', noNumberPassword);

    // Step 5: Click the "Change Password" button
    await page.click('#change-password-button');

    // Expected Result 1: Error message is displayed.
    await expect(page.locator('#error-message')).toContainText('Password must be at least 8 characters long, contain at least one uppercase character, and one number.');

    // The old password should still work. Simulate logging out and logging in with the old password to verify.
    await page.goto(`${baseURL}/logout`); // Replace with your actual logout URL

    // Mock the login API response
    await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === password) {
        const json = { token: 'mocked_token' };
        await route.fulfill({ json });
      } else {
        await route.abort(); // Simulate failed login
      }
    });

    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('#login-btn');
    await expect(page.locator('#welcome-message')).toContainText('Welcome'); // Check for successful login

     // Try logging in with the invalid new password, and expect failure.
     await page.route('**/api/login', async (route) => {
      const req = route.request();
      const body = await req.postDataJSON();
      if (body.username === username && body.password === noNumberPassword) {
        const json = { error: "Invalid Credentials" };
        await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify(json) });
      } else {
        await route.abort(); // Simulate failed login
      }
    });
    
    await page.goto(`${baseURL}/login`); // Replace with the login page URL
    await page.fill('#username', username);
    await page.fill('#password', noNumberPassword);
    await page.click('#login-btn');
    await expect(page.locator('#error-msg')).toContainText('Invalid credentials'); // Check for failed login
  });

});