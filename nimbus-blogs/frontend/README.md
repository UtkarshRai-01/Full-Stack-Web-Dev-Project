# Nimbus Blogs — Frontend

The Nimbus Blogs frontend is a React single-page application built with Vite. It provides the user interface for authentication, browsing and managing blog posts, profiles, bookmarks, following, administration, informational pages, and supporting features such as search, themes, sharing, reading progress, and the chatbot.

## 🌐 Live Website

[Visit Nimbus Blogs](https://nimbus-blogs.vercel.app/)

## Tech stack

The supplied source imports or structure indicate:

- React
- Vite
- React Router (`react-router-dom`)
- Framer Motion
- React Icons
- React Helmet Async
- `@react-oauth/google`
- CSS modules/files colocated with components
- Gemini integration through `services/geminiService.js`

The exact installed versions are recorded in `package-lock.json` and `package.json`.

## Directory structure

```text
frontend/
├── src/
│   ├── assets/
│   │   └── react.svg
│   ├── components/
│   │   ├── ChatBot/
│   │   │   ├── ChatBot.css
│   │   │   └── ChatBot.jsx
│   │   ├── common/
│   │   │   ├── DarkModeToggle.css
│   │   │   ├── DarkModeToggle.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   ├── SearchBar.css
│   │   │   ├── SearchBar.jsx
│   │   │   ├── ShareButtons.css
│   │   │   └── ShareButtons.jsx
│   │   ├── explore/
│   │   │   ├── BlogCard.css
│   │   │   ├── BlogCard.jsx
│   │   │   ├── TrendingSection.css
│   │   │   └── TrendingSection.jsx
│   │   ├── home/
│   │   │   ├── About.css
│   │   │   ├── About.jsx
│   │   │   ├── Contact.css
│   │   │   ├── Contact.jsx
│   │   │   ├── Features.css
│   │   │   ├── Features.jsx
│   │   │   ├── Hero.css
│   │   │   └── Hero.jsx
│   │   ├── layout/
│   │   │   ├── Footer.css
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.css
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProgressBar.css
│   │   │   └── ProgressBar.jsx
│   │   └── posts/
│   │       ├── PostCard.css
│   │       ├── PostCard.jsx
│   │       ├── PostEditor.css
│   │       └── PostEditor.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── hooks/
│   │   └── useReadingTime.js
│   ├── pages/
│   │   ├── AccountDeactivated.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── Auth.jsx
│   │   ├── Bookmarks.jsx
│   │   ├── Contact.jsx
│   │   ├── CreatePost.jsx
│   │   ├── EditPost.jsx
│   │   ├── Explore.jsx
│   │   ├── Following.jsx
│   │   ├── Guidelines.jsx
│   │   ├── Home.jsx
│   │   ├── Posts.jsx
│   │   ├── PostView.jsx
│   │   ├── Privacy.jsx
│   │   ├── Profile.jsx
│   │   └── Terms.jsx
│   ├── public/
│   │   ├── index.html
│   │   └── vite.svg
│   ├── services/
│   │   ├── api.js
│   │   └── geminiService.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

CSS files colocated with the JSX components/pages are included in the tree where supplied; the shortened tree above lists the principal component files and page modules.

## Application areas

|                Area               |                           Main files                                     |
|-----------------------------------|--------------------------------------------------------------------------|
| Application bootstrap and routing | `src/main.jsx`, `src/App.jsx`                                            |
| Authentication state              | `src/context/AuthContext.jsx`                                            |
| Theme state                       | `src/context/ThemeContext.jsx`                                           |
| Login and registration            | `src/pages/Auth.jsx`, `src/pages/Auth.css`                               |
| Route protection                  | `src/components/common/PrivateRoute.jsx`                                 |
| Home page sections                | `src/components/home/`                                                   |
| Navigation and footer             | `src/components/layout/`                                                 |
| Post creation and editing         | `src/pages/CreatePost.jsx`, `src/pages/EditPost.jsx`                     |
| Post browsing and reading         | `src/pages/Posts.jsx`, `src/pages/PostView.jsx`, `src/components/posts/` |
| Explore and trending              | `src/pages/Explore.jsx`, `src/components/explore/`                       |
| Bookmarks and following           | `src/pages/Bookmarks.jsx`, `src/pages/Following.jsx`                     |
| User profile                      | `src/pages/Profile.jsx`                                                  |
| Admin interface                   | `src/pages/AdminDashboard.jsx`                                           |
| Search and sharing                | `src/components/common/SearchBar.jsx`, `ShareButtons.jsx`                |
| Chatbot / Gemini integration      | `src/components/ChatBot/`, `src/services/geminiService.js`               |
| API client                        | `src/services/api.js`                                                    |
| Reading time                      | `src/hooks/useReadingTime.js`                                            |
| Legal and help pages              | `Guidelines.jsx`, `Privacy.jsx`, `Terms.jsx`, `Contact.jsx`              |

## Prerequisites

- Node.js compatible with the `engines` field in `package.json` (if defined).
- npm.
- Access to the running Nimbus Blogs backend for API-driven functionality.
- Any required public client-side configuration values.

## Installation and local development

From the repository's `nimbus-blogs` directory:

```bash
cd frontend
npm install
```

Create `frontend/.env` locally. Use only the exact variable names referenced through `import.meta.env` in the source. In particular, inspect:

- `src/services/api.js` for the backend API base URL.
- `src/services/geminiService.js` for Gemini-related configuration.
- `src/main.jsx` and `src/App.jsx` for any provider/client identifiers.

Start the development server using the script defined in `package.json`. For a standard Vite setup, the command is commonly:

```bash
npm run dev
```

Check `npm run` to see the scripts actually available in this project.

## Build and lint

The project includes `vite.config.js` and `eslint.config.js`. Use the scripts declared in `package.json`; standard Vite projects commonly provide:

```bash
npm run build
npm run lint
npm run preview
```

Run `npm run` first if a command is not defined. The production build output directory is controlled by Vite configuration (commonly `dist`).

## Environment configuration

The frontend contains a `.env` file, but secret values must never be committed or copied into this README.

To document the exact configuration:

1. Search the frontend source for `import.meta.env`.
2. Record each referenced variable name and its purpose.
3. Keep only browser-safe/public values in variables exposed to Vite.
4. Put private credentials (database passwords, JWT secrets, email passwords, private AI API keys, OAuth client secrets) on the backend or in the relevant provider's server-side environment settings.

Vite exposes variables with the `VITE_` prefix to client-side code. Treat every such value as public.

A frontend API base URL should point to the backend environment being used (local during development, deployed Render service in production). Use the exact variable name and fallback behavior implemented in `src/services/api.js`; do not assume a name without checking the file.

## Backend integration

The frontend API client is `src/services/api.js`. It centralizes HTTP communication with the backend. The backend route modules live under `../backend/routes/`.

For local development:

- Run the backend separately.
- Configure the frontend API base URL to the local backend address.
- Configure backend CORS to allow the local frontend origin if the backend enforces an origin allowlist.

For production:

- Configure the frontend API base URL to the deployed backend URL.
- Ensure backend CORS allows the deployed frontend origin.
- Rebuild/redeploy the frontend after changing Vite environment values.

## Authentication

Authentication state is managed by `src/context/AuthContext.jsx`. The authentication UI is in `src/pages/Auth.jsx`, and `PrivateRoute.jsx` is available for protected routes.

Google sign-in is presented using `@react-oauth/google`. The browser obtains a Google credential and the frontend passes it to the backend's Google-auth endpoint through the API service. The backend must verify the credential and create or retrieve the corresponding application user. Do not treat frontend-supplied profile data as proof of identity.

Keep Google client identifiers and authorized JavaScript origins aligned with the deployed frontend. Never put a Google OAuth client secret in a Vite environment variable.

## Deployment

The frontend is deployed separately from the backend. Configure the frontend hosting project with:

- Project/root directory: `nimbus-blogs/frontend` when the repository root is the parent directory, or `frontend` when the project root is already `nimbus-blogs`.
- Install command: follow the package manager and lockfile (`npm install` or the provider's clean-install equivalent).
- Build command: use the script in `package.json` (commonly `npm run build`).
- Output directory: confirm `vite.config.js` (commonly `dist`).
- Environment: production API base URL and any required public client identifiers.

If using client-side React Router routes, configure the frontend host to serve the SPA entry point for application routes, as required by that provider.

## Troubleshooting

### API requests fail

- Inspect the browser Network panel.
- Confirm the API base URL in `src/services/api.js` resolves to the intended backend.
- Check backend service status and logs in Render.
- Check CORS configuration on the backend.
- Confirm the frontend was rebuilt after changing Vite environment variables.

### Google sign-in fails

- Verify the Google client ID and authorized origins.
- Inspect the browser console and backend logs.
- Confirm the credential reaches the backend and is validated there.
- Do not publish credentials or tokens when asking for help.

### Gemini/chatbot feature fails

- Inspect `src/services/geminiService.js`.
- Confirm the configured provider and credential approach.
- Do not expose a private Gemini API key in client-side code. If the implementation currently requires a private key in the browser, move the request behind a backend endpoint before production use.

### A page refresh returns 404

Configure the frontend host's SPA rewrite/fallback so valid client-side routes serve `index.html`.

## Before committing

- Do not commit `.env`.
- Keep `package-lock.json` in version control.
- Run the project's lint/build scripts.
- Test authentication, protected routes, post browsing, post creation/editing, bookmarks, profile, and responsive layouts.
