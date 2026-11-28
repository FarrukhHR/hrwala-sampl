# HRWala account flows

This project now includes a Vite front end with a small Node server for account sessions and data. Run it with Node.js 20 or newer:

```sh
npm install
npm run dev
```

The dev server serves the app at `http://localhost:8787`. Build and run the same server for production with `npm run build` and `NODE_ENV=production npm start`.

## Server configuration

Copy `.env.example` to `.env` for local work, then set a long random `HRWALA_SESSION_SECRET` and the admin password. On hosting, add the same values in the server's private environment settings. Do not use `VITE_` prefixes for secrets; those values are compiled into browser code.

The admin email is `hrwala.net@gmail.com` by default. The admin password is read only by the server as `HRWALA_ADMIN_PASSWORD`. Admin login returns an HTTP-only signed session cookie. Candidate and employer passwords are stored as scrypt hashes. User, job and application JSON files and CV documents are written to `HRWALA_DATA_DIR` (default `./data`); keep this folder persistent and outside any public static directory.

## Included flows

- Candidate and employer signup, login, logout and profile completion.
- Candidate signup CV upload (PDF/DOCX, up to 4 MB); CV files are stored outside `public/`.
- Profile completion gates employee and employer dashboards.
- Public job search, employer job posting and candidate applications.
- Admin-only overview and management sections.

This server uses local JSON files for persistence. For a multi-instance production deployment, move accounts, jobs and applications to a managed database and store CVs in private object storage. The app is not configured for Google OAuth, password reset email, online payments, employer verification or admin account provisioning yet.
