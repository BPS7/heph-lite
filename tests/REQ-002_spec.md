## Test Case ID: TC_PWD_001
### Test Case Name: Successful Password Change
**Type**: Positive
**Description**: Verify that a logged-in user can successfully change their password to a valid password.
**Pre-conditions**:
1. User is logged in (assume a successful login flow exists and user has a valid session).  The exact mechanism of how the user accesses the password change functionality is outside the scope of this test case, but we assume it exists.  For example, the user might be on a profile page.
2. Password change functionality is accessible to the user.
3. Existing password change API endpoint is available and functioning (not specified in the context, assuming exists).

**Steps**:
1. Navigate to the password change page/interface. (Implied action - the interface is outside the context).
2. Enter the current password in the "current password" field (assume such a field exists).
3. Enter a new password in the "new password" field that meets the complexity requirements (e.g., "Password123").
4. Confirm the new password in the "confirm new password" field (e.g., "Password123").
5. Click the "Change Password" button. (Assuming this exists on the interface).

**Expected Result**:
1. The system displays a success message (e.g., "Password changed successfully").
2. The user can successfully log in with the new password.  This can be verified by logging out and logging in again.
3. The system no longer accepts the old password for login.

## Test Case ID: TC_PWD_002
### Test Case Name: Password Change with Invalid New Password (Too Short)
**Type**: Negative
**Description**: Verify that the system rejects a new password that is too short.
**Pre-conditions**:
1. User is logged in (assume a successful login flow exists and user has a valid session). The exact mechanism of how the user accesses the password change functionality is outside the scope of this test case, but we assume it exists.  For example, the user might be on a profile page.
2. Password change functionality is accessible to the user.
3. Existing password change API endpoint is available and functioning (not specified in the context, assuming exists).

**Steps**:
1. Navigate to the password change page/interface. (Implied action - the interface is outside the context).
2. Enter the current password in the "current password" field (assume such a field exists).
3. Enter a new password in the "new password" field that does *not* meet the complexity requirements (e.g., "Pass1").
4. Confirm the new password in the "confirm new password" field (e.g., "Pass1").
5. Click the "Change Password" button. (Assuming this exists on the interface).

**Expected Result**:
1. The system displays an error message indicating that the password does not meet the complexity requirements (e.g., "Password must be at least 8 characters long, contain at least one uppercase character, and one number.").
2. The password is *not* changed. User should still be able to login with the old password.
3. The system does not accept the invalid password ("Pass1") for login.

## Test Case ID: TC_PWD_003
### Test Case Name: Password Change with Invalid New Password (No Uppercase)
**Type**: Negative
**Description**: Verify that the system rejects a new password that does not contain an uppercase character.
**Pre-conditions**:
1. User is logged in (assume a successful login flow exists and user has a valid session). The exact mechanism of how the user accesses the password change functionality is outside the scope of this test case, but we assume it exists.  For example, the user might be on a profile page.
2. Password change functionality is accessible to the user.
3. Existing password change API endpoint is available and functioning (not specified in the context, assuming exists).

**Steps**:
1. Navigate to the password change page/interface. (Implied action - the interface is outside the context).
2. Enter the current password in the "current password" field (assume such a field exists).
3. Enter a new password in the "new password" field that does *not* meet the complexity requirements (e.g., "password12").
4. Confirm the new password in the "confirm new password" field (e.g., "password12").
5. Click the "Change Password" button. (Assuming this exists on the interface).

**Expected Result**:
1. The system displays an error message indicating that the password does not meet the complexity requirements (e.g., "Password must be at least 8 characters long, contain at least one uppercase character, and one number.").
2. The password is *not* changed. User should still be able to login with the old password.
3. The system does not accept the invalid password ("password12") for login.

## Test Case ID: TC_PWD_004
### Test Case Name: Password Change with Invalid New Password (No Number)
**Type**: Negative
**Description**: Verify that the system rejects a new password that does not contain a number.
**Pre-conditions**:
1. User is logged in (assume a successful login flow exists and user has a valid session). The exact mechanism of how the user accesses the password change functionality is outside the scope of this test case, but we assume it exists.  For example, the user might be on a profile page.
2. Password change functionality is accessible to the user.
3. Existing password change API endpoint is available and functioning (not specified in the context, assuming exists).

**Steps**:
1. Navigate to the password change page/interface. (Implied action - the interface is outside the context).
2. Enter the current password in the "current password" field (assume such a field exists).
3. Enter a new password in the "new password" field that does *not* meet the complexity requirements (e.g., "PasswordAA").
4. Confirm the new password in the "confirm new password" field (e.g., "PasswordAA").
5. Click the "Change Password" button. (Assuming this exists on the interface).

**Expected Result**:
1. The system displays an error message indicating that the password does not meet the complexity requirements (e.g., "Password must be at least 8 characters long, contain at least one uppercase character, and one number.").
2. The password is *not* changed. User should still be able to login with the old password.
3. The system does not accept the invalid password ("PasswordAA") for login.
