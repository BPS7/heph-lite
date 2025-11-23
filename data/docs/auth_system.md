# Authentication System Architecture

## Overview
The authentication system handles user login and session management.

## API
### POST /api/login
- **Input**: JSON { "username": "string", "password": "string" }
- **Output**:
    - 200 OK: { "token": "..." }
    - 401 Unauthorized: { "error": "Invalid credentials" }
    - 403 Forbidden: { "error": "Account locked" }

## Security Policy
- **Lockout**: After 3 consecutive failed login attempts, the account is locked for 15 minutes.
- **Passwords**: Must be at least 8 characters.

## UI Components
- **Login Form**: Contains `#username`, `#password` inputs and a `#login-btn` button.
- **Error Message**: Displayed in `#error-msg`.
