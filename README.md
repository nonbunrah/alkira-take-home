# Login + MFA Demo

Hi, my name is RJ Bamrah, and this take-home submission is for Alkira. The project showcases a login page with MFA and role-aware controls, modeled as a compact library circulation desk where read/write users can toggle books between “Available” and “Checked Out,” while read-only users review the catalog without edit controls.

## Setup

```bash
npm install
```

## Start the app

```bash
npm run dev
```

The Vite dev server starts on `http://127.0.0.1:5173` and the mock auth service runs entirely in-memory.

### MFA demo note
For the sake of the exercise, the six-digit OTP generated during login/sign-up is surfaced directly on the MFA screen under “Demo code.” This keeps the flow self-contained without requiring an email provider, while still exercising the second-factor UX and error handling.

## Quality checks

```bash
npm run lint
npm run build
```

## End-to-end tests

```bash
npm run test:e2e
```

This command launches the Vite dev server automatically before executing the Cypress suite. The tests cover:

- Successful sign-up, MFA, and record toggling by a read/write user.
- Invalid credential handling on the login form.
- Read-only user confirmation (with edit actions hidden).
