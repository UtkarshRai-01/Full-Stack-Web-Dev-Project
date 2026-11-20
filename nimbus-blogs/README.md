# Nimbus Blogs

Nimbus Blogs is a full-stack blogging application built with a React frontend, a Node.js/Express backend, and MongoDB Atlas. The frontend is deployed separately from the backend; the backend is hosted on Render and connects to MongoDB Atlas.

> **Documentation note:** This README is based on the project structure and deployment details supplied for this repository. Exact API paths, environment-variable names, npm scripts, and implementation-specific behavior should be confirmed against the source files before being treated as an exhaustive API or operations reference. Do not publish `.env` files or secret values.

## Repository layout

```text
Full-Stack-Project-main/
├── nimbus-blogs/
│   ├── backend/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   ├── admin.js
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Bookmark.js
│   │   │   ├── Post.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── admin.js
│   │   │   ├── auth.js
│   │   │   ├── bookmarks.js
│   │   │   ├── contact.js
│   │   │   ├── posts.js
│   │   │   └── users.js
│   │   ├── services/
│   │   │   └── emailService.js
│   │   ├── utils/
│   │   │   ├── createAdmin.js
│   │   │   └── deleteAdmin.js
│   │   ├── .env
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── README.md
│   │   └── server.js
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   │   └── react.svg
│   │   │   ├── components/
│   │   │   │   ├── ChatBot/
│   │   │   │   │   ├── ChatBot.css
│   │   │   │   │   └── ChatBot.jsx
│   │   │   │   ├── common/
│   │   │   │   │   ├── DarkModeToggle.css
│   │   │   │   │   ├── DarkModeToggle.jsx
│   │   │   │   │   ├── PrivateRoute.jsx
│   │   │   │   │   ├── SearchBar.css
│   │   │   │   │   ├── SearchBar.jsx
│   │   │   │   │   ├── ShareButtons.css
│   │   │   │   │   └── ShareButtons.jsx
│   │   │   │   ├── explore/
│   │   │   │   │   ├── BlogCard.css
│   │   │   │   │   ├── BlogCard.jsx
│   │   │   │   │   ├── TrendingSection.css
│   │   │   │   │   └── TrendingSection.jsx
│   │   │   │   ├── home/
│   │   │   │   │   ├── About.css
│   │   │   │   │   ├── About.jsx
│   │   │   │   │   ├── Contact.css
│   │   │   │   │   ├── Contact.jsx
│   │   │   │   │   ├── Features.css
│   │   │   │   │   ├── Features.jsx
│   │   │   │   │   ├── Hero.css
│   │   │   │   │   └── Hero.jsx
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Footer.css
│   │   │   │   │   ├── Footer.jsx
│   │   │   │   │   ├── Navbar.css
│   │   │   │   │   ├── Navbar.jsx
│   │   │   │   │   ├── ProgressBar.css
│   │   │   │   │   └── ProgressBar.jsx
│   │   │   │   └── posts/
│   │   │   │       ├── PostCard.css
│   │   │   │       ├── PostCard.jsx
│   │   │   │       ├── PostEditor.css
│   │   │   │       └── PostEditor.jsx
│   │   │   ├── context/
│   │   │   │   ├── AuthContext.jsx
│   │   │   │   └── ThemeContext.jsx
│   │   │   ├── hooks/
│   │   │   │   └── useReadingTime.js
│   │   │   ├── pages/
│   │   │   │   ├── AccountDeactivated.jsx
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── Auth.jsx
│   │   │   │   ├── Bookmarks.jsx
│   │   │   │   ├── Contact.jsx
│   │   │   │   ├── CreatePost.jsx
│   │   │   │   ├── EditPost.jsx
│   │   │   │   ├── Explore.jsx
│   │   │   │   ├── Following.jsx
│   │   │   │   ├── Guidelines.jsx
│   │   │   │   ├── Home.jsx
│   │   │   │   ├── Posts.jsx
│   │   │   │   ├── PostView.jsx
│   │   │   │   ├── Privacy.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   └── Terms.jsx
│   │   │   ├── public/
│   │   │   │   ├── index.html
│   │   │   │   └── vite.svg
│   │   │   ├── services/
│   │   │   │   ├── api.js
│   │   │   │   └── geminiService.js
│   │   │   ├── App.css
│   │   │   ├── App.jsx
│   │   │   ├── index.css
│   │   │   └── main.jsx
│   │   ├── .env
│   │   ├── eslint.config.js
│   │   ├── index.html
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── README.md
│   │   └── vite.config.js
│   ├── package-lock.json
│   └── README.md
└── .gitignore
```

The tree above reflects the supplied project layout. The two `README.md` files inside `frontend/` and `backend/` are component-specific documentation; this root README is the project overview.

## Features represented in the codebase

The project structure includes the following application areas:

- **Authentication and accounts:** authentication page, auth context, private-route component, user routes, and account-deactivation page.
- **Google sign-in:** Google Identity Services integration through `@react-oauth/google` in the frontend, with a backend Google-auth route.
- **Blog posts:** post listing, post viewing, creation, editing, reusable post cards, and an editor component.
- **Discovery:** Explore page, search component, blog cards, and trending section.
- **Bookmarks and following:** dedicated pages and backend route modules.
- **Profiles and administration:** profile page, admin dashboard, admin middleware, and admin routes.
- **Contact and email:** contact UI, contact route, and email service.
- **Writing assistance:** chatbot component and Gemini service module.
- **Reading experience:** reading-time hook, progress bar, sharing buttons, and dark-mode/theme context.
- **Informational pages:** guidelines, privacy, and terms.

The exact behavior and permissions for each feature are implemented in the corresponding source files.

## Technology and services

Area                    Technology / Service
----------------------  --------------------------------------------
Frontend                React
Frontend build tooling  Vite
Frontend routing        React Router
UI animation            Framer Motion
Icons                   React Icons
Page metadata           React Helmet Async
Google sign-in UI       @react-oauth/google
Backend                 Node.js and Express
Database                MongoDB Atlas
Database ODM            Confirm the installed package in backend/package.json
Backend hosting         Render
Frontend hosting        Confirm the deployed frontend provider in the deployment dashboard
AI integration          Gemini service module
Email                   Backend email service

## Architecture overview

```text
Visitor's browser
      |
      v
React frontend (Vite build)
      |
      | HTTP requests through frontend/src/services/api.js
      v
Node.js / Express API on Render
      |
      +---- Authentication and user routes
      +---- Posts, bookmarks and admin routes
      +---- Contact and email service
      |
      v
MongoDB Atlas
```

Additional integrations:

- Google Identity Services supplies a Google credential to the frontend. The frontend sends that credential to the backend Google-auth endpoint; the backend is responsible for validating it and issuing the application's own authentication response.
- The frontend Gemini service module supports the chatbot/AI feature. Keep any provider API key on the server if the implementation requires a secret; never expose private API keys in browser code.
- The backend email service handles email-related functionality. Configure its credentials only in the backend hosting environment.

## Local development

### Prerequisites

- Node.js version compatible with both `package.json` files.
- npm.
- A MongoDB Atlas database or another MongoDB instance reachable by the backend.
- Required third-party credentials for the integrations enabled in your environment.

Check the `engines` field and scripts in each `package.json` for the exact Node.js version and available commands.

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd Full-Stack-Project-main/nimbus-blogs
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a local `.env` file using the variable names referenced by `server.js`, `config/db.js`, route modules, middleware, and services. Do not copy production secrets into a public repository.

Start the backend using the script defined in `backend/package.json`. If no start script is defined, inspect `server.js` and use the appropriate Node command.

### 3. Configure the frontend

In a second terminal:

```bash
cd Full-Stack-Project-main/nimbus-blogs/frontend
npm install
```

Create the frontend `.env` file using the exact Vite-prefixed variable names read by `src/services/api.js`, `src/services/geminiService.js`, and `src/main.jsx`. Vite exposes variables prefixed with `VITE_` to browser code, so those values must never contain secrets.

Start the frontend using the development script defined in `frontend/package.json` (commonly `npm run dev` for Vite projects).

### 4. Connect frontend and backend

Set the frontend API base URL to the backend's local development address using the variable expected by `src/services/api.js`. Configure the backend's allowed frontend origin/CORS setting, if present, to include the local frontend origin.

The exact variable names and port numbers are intentionally not guessed here; use the names and defaults in the source code and package scripts.

## Environment variables and secrets

There are `.env` files in the supplied frontend and backend trees. They are intentionally not reproduced in this README.

Before deploying or sharing the repository:

1. Keep real `.env` files out of Git.
2. Commit safe `.env.example` files containing variable names and placeholder values only.
3. Set production values in the relevant hosting provider's environment-variable settings.
4. Rotate any credential that has ever been committed, pasted into a public issue, or otherwise exposed.
5. Never put database credentials, JWT signing secrets, email passwords, or private AI-provider keys in `VITE_` variables.

To prepare a complete environment-variable reference, inspect every `process.env.*` access in the backend and every `import.meta.env.*` access in the frontend. Document each exact name, purpose, and whether it is required.

## Deployment overview

### Frontend

Deploy the `frontend/` directory as the frontend project root. Use the build and output-directory settings specified by `frontend/package.json` and `vite.config.js` (Vite commonly builds to `dist`, but confirm the actual configuration). Configure the production API base URL and any public client-side integration identifiers in the frontend environment.

### Backend

The backend is hosted on **Render**.

- Set the Render service root directory to `nimbus-blogs/backend` when deploying from the repository root, or `backend` if the Render repository root is already `nimbus-blogs`.
- Use the install and start commands defined by `backend/package.json`.
- Add all required backend environment variables in Render.
- Confirm the service can reach MongoDB Atlas and that CORS allows the deployed frontend origin.

### MongoDB Atlas network access

The backend connects to MongoDB Atlas from Render. The Atlas IP access list was configured with the Render service's outbound ranges.

The broad `0.0.0.0/0` entry was removed after the application was tested successfully with the Render ranges. These Render ranges are shared by other Render services in the same region; they are not dedicated IPs for this application. Re-check the current outbound ranges in the Render dashboard and Render documentation before changing the Atlas allowlist.

MongoDB Atlas uses its project IP access list to control which source IP addresses can attempt to connect. See the official [Atlas IP access list documentation](https://www.mongodb.com/docs/atlas/security/ip-access-list/) and [MongoDB's Render integration guide](https://www.mongodb.com/docs/atlas/reference/partner-integrations/render/).

## Security practices

- Keep `.env` files and secrets out of source control.
- Use a MongoDB database user with only the permissions the application requires.
- Keep the Atlas IP access list restricted to the backend's required outbound network ranges and any explicitly required developer IPs.
- Use HTTPS for deployed frontend-to-backend traffic.
- Validate Google credentials on the backend; do not trust client-supplied user identity fields.
- Enforce authentication and authorization in backend middleware, not only by hiding frontend pages.
- Validate and sanitize user input on the backend.
- Avoid logging passwords, tokens, database connection strings, or raw private credentials.
- Keep dependencies updated and review security advisories.
- Protect admin creation/deletion utilities and never expose them as public unauthenticated routes.

## Useful source-code entry points

Purpose                         Files to Inspect
------------------------------  --------------------------------------------
Frontend bootstrap and providers frontend/src/main.jsx, frontend/src/App.jsx
Frontend API configuration      frontend/src/services/api.js
Authentication state            frontend/src/context/AuthContext.jsx
Authentication UI               frontend/src/pages/Auth.jsx
Theme state                     frontend/src/context/ThemeContext.jsx
Backend startup                  backend/server.js
Database connection              backend/config/db.js
Authentication middleware       backend/middleware/auth.js
Admin authorization              backend/middleware/admin.js
Error handling                   backend/middleware/errorHandler.js
Data models                      backend/models/
API route modules                backend/routes/
Email integration                backend/services/emailService.js

## Troubleshooting

### Frontend cannot reach the API

- Verify the API base URL read by `frontend/src/services/api.js`.
- Check the deployed backend URL and Render service status.
- Check browser network errors and backend CORS configuration.
- Confirm that the frontend was rebuilt after changing Vite environment variables.

### Backend cannot connect to MongoDB Atlas

- Check the backend database connection variable and credentials in Render.
- Confirm the Atlas cluster is running.
- Confirm the Render outbound IP ranges currently shown for the service are present and active in Atlas.
- Check Render logs for the underlying connection error.
- Do not restore `0.0.0.0/0` as a first troubleshooting step; identify the missing or changed network range first.

### Google sign-in fails

- Verify the configured Google OAuth client ID and authorized origins.
- Confirm the frontend sends the returned credential to the backend.
- Check backend credential verification and the Google-auth route logs.
- Do not expose client secrets or server credentials in frontend variables.

### Email or chatbot features fail

- Check the relevant backend email-service or frontend Gemini-service configuration.
- Verify provider credentials and quotas in the provider dashboard.
- Inspect server/browser logs without sharing secret values.

## Maintenance

- Keep `package-lock.json` files committed so installs remain reproducible.
- Review dependency updates before deploying.
- Test sign-in, registration, Google sign-in, post reading, post creation/editing, bookmarks, profile actions, and admin-only workflows after relevant changes.
- Keep the root, frontend, and backend READMEs aligned when routes, environment variables, deployment settings, or features change.

## License

Add the project's chosen license here before distributing or accepting external contributions.
