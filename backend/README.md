# Password reset in the local lab

The frontend runs at `http://localhost:5173` and the API at
`http://localhost:5001/api`. Start each with `npm run dev` in its directory.

1. On the login page, select **Forgot Password?** and enter a registered email.
2. Open the link printed after **PASSWORD RESET LINK** in the backend terminal.
3. Enter and confirm a password with at least eight characters.
4. Return to login and use the new password.

Reset links expire after 15 minutes. Requesting another link replaces the old
one, and a successful reset makes the link unusable and revokes earlier login
sessions. Unknown emails receive the same response as registered emails.

This lab prints reset links to the backend terminal; it does not send email.
Email delivery must replace the console output before use by real users. Never
share the reset link or backend logs containing it. `CLIENT_URL` in `backend/.env`
sets the frontend address used in links and defaults to `http://localhost:5173`.

## API

- `POST /api/auth/forgot-password` with `{ "email": "user@example.com" }`.
- `POST /api/auth/reset-password/:token` with `{ "password": "new-password" }`.

## Tests

Run `npm test` in `backend`. The regression tests use mocked storage and do not
connect to MongoDB or change existing accounts.
