# playwright-poc
Echelix POC

# Playwright POC – Password Reset (API → Email → UI)

## What this POC does
This project demonstrates Playwright as a unified automation framework to validate an end-to-end password reset workflow:
1) Trigger password reset via API  
2) Retrieve password reset email via Gmail API  
3) Parse the email and extract the reset link  
4) Open the link in the browser and complete the reset via UI  
5) Verify login succeeds with the new password  

## Tech Stack
- Playwright Test Runner (TypeScript / Node.js)
- Gmail API integration
- HTML reporting via Playwright

## Project Structure
playwright-poc/
tests/passwordReset.spec.ts
api/userApiClient.ts
pages/loginPage.ts
pages/resetPasswordPage.ts
services/gmailService.ts
utils/emailParser.ts
playwright.config.ts

“If env vars aren’t configured, the E2E test is skipped by design.”

## Setup
### Install dependencies
```bash
npm install
npx playwright install
