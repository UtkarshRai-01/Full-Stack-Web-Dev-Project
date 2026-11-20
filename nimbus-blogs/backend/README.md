# Nimbus Blogs — Backend

The Nimbus Blogs backend is the server-side API for the application. It is hosted on **Render** and connects to **MongoDB Atlas**. The supplied project structure separates database configuration, middleware, data models, route handlers, email functionality, and administrative utilities.

## Technology and responsibilities

The backend is responsible for:

- Starting the HTTP API from `server.js`.
- Connecting to MongoDB through `config/db.js`.
- Handling authentication and user-related operations.
- Verifying/processing Google sign-in credentials.
- Serving post, bookmark, contact, user, and admin route modules.
- Enforcing authentication and admin authorization through middleware.
- Centralizing error handling.
- Sending email through `services/emailService.js`.
- Defining persisted data through the Mongoose-style model files (confirm the ODM dependency in `package.json`).

## Directory structure

```text
backend/
├── config/
│   └── db.js
├── middleware/
│   ├── admin.js
│   ├── auth.js
│   └── errorHandler.js
├── models/
│   ├── Bookmark.js
│   ├── Post.js
│   └── User.js
├── routes/
│   ├── admin.js
│   ├── auth.js
│   ├── bookmarks.js
│   ├── contact.js
│   ├── posts.js
│   └── users.js
├── services/
│   └── emailService.js
├── utils/
│   ├── createAdmin.js
│   └── deleteAdmin.js
├── .env
├── package-lock.json
├── package.json
├── README.md
└── server.js
```

## Module guide

| Module                      |             Responsibility indicated by its location/name                            |
|-----------------------------|--------------------------------------------------------------------------------------|
| `server.js`                 | Creates/configures the server, mounts middleware/routes, and starts listening        |
| `config/db.js`              | Establishes the MongoDB connection                                                   |
| `middleware/auth.js`        | Authentication checks for protected API requests                                     |
| `middleware/admin.js`       | Admin authorization checks                                                           |
| `middleware/errorHandler.js`| Centralized error responses/logging                                                  |
| `models/User.js`            | User data model                                                                      |
| `models/Post.js`            | Blog post data model                                                                 |
| `models/Bookmark.js`        | Bookmark data model                                                                  |
| `routes/auth.js`            | Registration, login, and Google-auth-related routes (confirm exact handlers in file) |
| `routes/users.js`           | User/profile-related routes                                                          |
| `routes/posts.js`           | Blog post operations                                                                 |
| `routes/bookmarks.js`       | Bookmark operations                                                                  |
| `routes/admin.js`           | Administrative operations                                                            |
| `routes/contact.js`         | Contact form endpoint(s)                                                             |
| `services/emailService.js`  | Email provider integration                                                           |
| `utils/createAdmin.js`      | Administrative account creation utility                                              |
| `utils/deleteAdmin.js`      | Administrative account deletion utility                                              |

## Prerequisites

- Node.js version compatible with `package.json`.
- npm.
- A MongoDB Atlas cluster or reachable MongoDB deployment.
- Required credentials for authentication, email, and other enabled integrations.

Check `package.json` for exact scripts, dependency versions, and any Node.js engine requirement.

## Install and run locally

From the repository's `nimbus-blogs` directory:

```bash
cd backend
npm install
```

Create `backend/.env` with the exact variable names read by the backend. Inspect `server.js`, `config/db.js`, all route modules, middleware, and `services/emailService.js` for environment-variable references.

Run the script defined in `package.json`. If the package has no development script, inspect the startup code and use the appropriate command for `server.js`. Use `npm run` to list available scripts.

## Environment variables

The supplied tree contains `backend/.env`, but its values are secrets and are deliberately not reproduced here.

Create a private environment-variable reference by searching the backend source for `process.env`. For every variable, document:

- Exact variable name.
- What it configures.
- Whether it is required in local development and production.
- Which provider supplies the value.
- Whether the value is a secret.

Typical categories to verify in the code include:

- Server port and runtime environment.
- MongoDB connection string.
- Application token/signing secret.
- Google OAuth audience/client identifier used for server-side credential verification.
- Frontend origin(s) used by CORS.
- Email provider credentials and sender configuration.
- Any other external-service credentials.

These are categories to inspect, not a claim that the project uses a particular variable name. Never publish actual values.

## Database

The backend connects to MongoDB through `config/db.js`. The data-model files are:

- `models/User.js`
- `models/Post.js`
- `models/Bookmark.js`

The actual schema fields, indexes, references, and validation rules are defined in those model files.

### MongoDB Atlas network access

The production backend runs on Render. The Atlas project IP access list was restricted to the Render outbound ranges displayed for the service:

```text
74.220.48.0/24
74.220.56.0/24
```

The broad `0.0.0.0/0` rule was removed after the live application was tested successfully with these ranges.

Important operational notes:

- Render states that standard outbound IP ranges are shared with other Render services in the same region; they are not unique to this service.
- Check the current outbound IP ranges in the Render dashboard before changing Atlas network access.
- If the service's region or outbound networking changes, update the Atlas IP access list and test connectivity.
- If a developer needs direct access from a laptop, add that developer's current public IP separately and remove it when no longer needed.
- Use a least-privilege MongoDB database user and strong credentials.

Official references:
- [Render outbound IP addresses](https://render.com/docs/outbound-ip-addresses)
- [MongoDB Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [MongoDB integration guide for Render](https://www.mongodb.com/docs/atlas/reference/partner-integrations/render/)

## Authentication and authorization

The backend contains separate authentication and admin middleware:

- `middleware/auth.js`
- `middleware/admin.js`

Authentication establishes whether a request belongs to an authenticated application user. Admin middleware should additionally enforce the required administrative role/permission for privileged operations.

The authentication route module is `routes/auth.js`. The frontend uses Google Identity Services to obtain a credential and sends it to the backend. The backend must validate the Google credential server-side against the intended Google client ID/audience, then issue the application's own authentication response.

Security requirements:

- Never trust a user ID, role, email, or admin flag supplied only by the browser.
- Verify Google credentials on the server.
- Protect privileged routes with server-side authorization middleware.
- Keep signing secrets and OAuth client secrets out of source control.
- Avoid logging passwords, access tokens, raw Google credentials, or connection strings.
- Use appropriate password hashing and token expiration settings as implemented in the authentication code.

## API routes

The route modules show the API's functional areas:

| Route module          | Functional area    |
|-----------------------|--------------------|
| `routes/auth.js`      | Authentication     |
| `routes/users.js`     | Users and profiles |
| `routes/posts.js`     | Blog posts         |
| `routes/bookmarks.js` | Bookmarks          |
| `routes/admin.js`     | Administration     |
| `routes/contact.js`   | Contact form       |

The exact mount prefixes, endpoint paths, HTTP methods, request schemas, response shapes, and authorization requirements are defined in `server.js` and the individual route files. Inspect those files before publishing a detailed endpoint table or integrating another client. Do not infer route URLs from filenames.

## Email service

`services/emailService.js` contains the email integration. Review that file to identify the provider, required configuration, sender identity, and error behavior. Keep email credentials in Render environment variables and never expose them to the frontend.

## Administrative utilities

The `utils/` directory contains:

- `createAdmin.js`
- `deleteAdmin.js`

Treat these as privileged maintenance utilities. Read their implementation and usage instructions before running them. Execute them only in a controlled environment with the intended database configured. Do not expose these scripts through public routes or commit credentials used to run them.

## Deployment on Render

The backend is deployed on Render.

Recommended configuration checklist:

1. Connect the Git repository to Render.
2. Set the service root directory to `nimbus-blogs/backend` if the repository root is `Full-Stack-Project-main`, or `backend` if Render's repository root is already `nimbus-blogs`.
3. Set the install/build and start commands based on `backend/package.json`.
4. Add all required backend environment variables in the Render service dashboard.
5. Confirm the service's port handling matches the Render runtime and `server.js`.
6. Confirm the backend can connect to MongoDB Atlas using the configured Atlas IP access list.
7. Configure CORS to allow the deployed frontend origin.
8. Review Render logs after deployment and test the API through the frontend.

Do not guess a start command or port variable; use the package scripts and server implementation.

## Logging and error handling

`middleware/errorHandler.js` is the centralized error-handling module. `server.js` determines how it is registered. In production:

- Return safe, useful error messages to clients.
- Keep stack traces and internal details in server logs only.
- Never log secrets or complete authentication credentials.
- Monitor Render logs after deployments and when database or email operations fail.

## Troubleshooting

### MongoDB connection fails

- Check the database connection variable in Render.
- Confirm the MongoDB Atlas cluster is active.
- Check Atlas IP access list entries and their status.
- Confirm the current Render outbound ranges for the service.
- Check Render logs for DNS, authentication, TLS, or network errors.
- Do not immediately reopen `0.0.0.0/0`; first identify the specific connectivity issue.

### Frontend receives CORS errors

- Check the CORS configuration in `server.js` or the middleware setup.
- Ensure the exact deployed frontend origin is allowed.
- Avoid using a broad wildcard origin with credentialed requests.

### Authentication fails

- Check the auth route and auth middleware.
- Confirm frontend and backend agree on token transport and response format.
- For Google sign-in, verify the credential on the backend and check that the configured audience matches the frontend Google client ID.
- Never share live tokens or credential payloads in support requests.

### Email delivery fails

- Check `emailService.js` and the relevant Render environment variables.
- Verify provider credentials, sender verification, quotas, and provider logs.

## Operational security checklist

- Keep `.env` out of Git and rotate any exposed secrets.
- Use a least-privilege database user.
- Restrict Atlas network access to required outbound ranges.
- Keep authentication and admin checks on the server.
- Validate request bodies and parameters.
- Use secure password hashing and appropriately scoped tokens.
- Configure CORS for known frontend origins.
- Keep dependencies patched.
- Review logs for sensitive-data leakage.
- Run admin utilities only when needed and with the correct production safeguards.
