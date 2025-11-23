## Test Case ID: TC_LOGIN_001
### Test Case Name: Successful Login
**Type**: Positive
**Description**: Verifies that a user can successfully log in with valid credentials.
**Pre-conditions**:
*   A user account exists with known username and password.
*   The account is not currently locked.
**Steps**:
1.  Navigate to the login page.
2.  Enter the valid username in the `#username` field.
3.  Enter the valid password in the `#password` field.
4.  Click the `#login-btn` button.
**Expected Result**:
*   The system returns a 200 OK response with a valid token in the response body.
*   The user is redirected to the appropriate post-login page (assuming there is one, implicit in the 'token').
*   The `#error-msg` is not displayed.

## Test Case ID: TC_LOGIN_002
### Test Case Name: Account Lockout after 3 Failed Attempts
**Type**: Negative
**Description**: Verifies that an account is locked after three consecutive failed login attempts.
**Pre-conditions**:
*   A user account exists with a known username and password.
*   The account is not currently locked.
**Steps**:
1. Navigate to the login page.
2. Enter the valid username in the `#username` field.
3. Enter an incorrect password in the `#password` field.
4. Click the `#login-btn` button.
5. Verify that a 401 Unauthorized error is received and the `#error-msg` displays "Invalid credentials".
6. Repeat steps 2-5 two more times.
7. Enter the valid username in the `#username` field.
8. Enter an incorrect or the valid password in the `#password` field.
9. Click the `#login-btn` button.
**Expected Result**:
*   The system returns a 403 Forbidden error with an error message indicating the account is locked (e.g., `{ "error": "Account locked" }`).
*   The `#error-msg` displays a message indicating the account is locked.

## Test Case ID: TC_LOGIN_003
### Test Case Name: Invalid Username
**Type**: Negative
**Description**: Verifies that an invalid username results in an error.
**Pre-conditions**:
*   A user account does NOT exist with the provided username.
**Steps**:
1. Navigate to the login page.
2. Enter an invalid username in the `#username` field.
3. Enter any password in the `#password` field.
4. Click the `#login-btn` button.
**Expected Result**:
*   The system returns a 401 Unauthorized error with the message "Invalid credentials" in the response body.
*   The `#error-msg` displays "Invalid credentials".

## Test Case ID: TC_LOGIN_004
### Test Case Name: Account Unlock after Timeout
**Type**: Positive
**Description**: Verifies that a locked account is unlocked after the specified timeout period (15 minutes).
**Pre-conditions**:
*   A user account exists with a known username and password.
*   The account is currently locked due to previous failed login attempts.
**Steps**:
1. Wait for 15 minutes (or slightly longer to account for clock drift).
2. Navigate to the login page.
3. Enter the valid username in the `#username` field.
4. Enter the valid password in the `#password` field.
5. Click the `#login-btn` button.
**Expected Result**:
*   The system returns a 200 OK response with a valid token in the response body.
*   The user is redirected to the appropriate post-login page.
*   The `#error-msg` is not displayed.
