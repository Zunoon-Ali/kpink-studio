# Admin sign-in setup

Admin sign-in is limited in code to the three addresses in `src/lib/auth/admin-allowlist.json`. Password sign-in and Google sign-in both require a one-time code sent to that account's email. Google sign-in also requires an active seeded admin row; it does not create accounts.

## 1. Configure PostgreSQL and the session secret

Put the real Neon/PostgreSQL connection strings in the local `.env` as `DATABASE_URL` and `DIRECT_URL`. Generate a private session key and place it in `AUTH_SECRET`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep `.env` out of Git. Apply the login-code table to the database:

```powershell
npx prisma db push
```

## 2. Create or reset the three admin accounts

Run this once after the database is reachable. The script reads the initial password from the process environment and saves only bcrypt hashes. Re-running it resets the password for all three accounts.

```powershell
$securePassword = Read-Host "Initial shared admin password" -AsSecureString
$env:ADMIN_INITIAL_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
npm run admin:seed
Remove-Item Env:ADMIN_INITIAL_PASSWORD
Remove-Variable securePassword
```

## 3. Configure email OTP

For Gmail SMTP, use a dedicated sending account. Turn on Google 2-Step Verification, create an App Password, then set these local `.env` values. Put the App Password in `SMTP_PASSWORD`, never the account's regular password. Google's [App Password instructions](https://support.google.com/mail/answer/185833) note that App Passwords require 2-Step Verification and may be unavailable for some managed or protected accounts; use an SMTP provider if that applies.

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="kpinkstudio22@gmail.com"
SMTP_PASSWORD="your-16-character-app-password"
SMTP_FROM="K Pink Studio <kpinkstudio22@gmail.com>"
```

## 4. Create the Google OAuth client

In [Google Cloud Console](https://console.cloud.google.com/), create/select a project, configure **Google Auth Platform → Branding** and **Audience**, then create a **Web application** client under **Clients**. Add the local and production origins, plus the exact redirect URIs below. Google's [web-server OAuth guide](https://developers.google.com/identity/protocols/oauth2/web-server) requires the redirect URI to match exactly.

| Environment | Authorized JavaScript origin | Authorized redirect URI |
| --- | --- | --- |
| Local | `http://localhost:3000` | `http://localhost:3000/api/auth/google/callback` |
| Production | `https://YOUR-DOMAIN` | `https://YOUR-DOMAIN/api/auth/google/callback` |

Set the issued client ID and client secret in `.env`:

```env
GOOGLE_CLIENT_ID="your-web-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/google/callback"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

For production, change both URL values to the HTTPS production domain. In **Audience**, add the three allowlisted Google accounts as test users while the app is in Testing mode. Google's [Audience guidance](https://support.google.com/cloud/answer/15549945) says Testing apps are limited to listed test users. The app requests only `openid email profile`; the server validates Google's signed ID token, issuer, audience, nonce, and verified email, then checks the hard-coded allowlist and sends the same email OTP second factor.

Start the app and sign in at `http://localhost:3000/login`. Google credentials, SMTP credentials, and the real database URL are required before either flow can complete.
