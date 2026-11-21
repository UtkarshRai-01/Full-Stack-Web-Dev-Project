# Nimbus Blogs

**A Full-Stack Blogging Platform**

Nimbus Blogs is a modern full-stack blogging platform built to bring writers and readers together. It provides an interactive space to create, publish, discover, and manage blog posts, with features such as Google authentication, bookmarks, user profiles, AI-powered assistance, and administrative controls.

## 🌐 Live Website

[Visit Nimbus Blogs](https://nimbus-blogs.vercel.app/)

## About the Project

Nimbus Blogs is designed to deliver a complete blogging experience through a responsive frontend and a RESTful backend.

The application uses React and Vite for the frontend, Node.js and Express for backend services, and MongoDB Atlas for database management through Mongoose.

The platform integrates Google authentication, Gemini AI, Cloudinary image management, and email services to provide additional functionality.

## Features

- **Authentication:** User registration and login with email/password and Google Sign-In.
- **Blog Management:** Create, edit, publish, view, and manage blog posts.
- **Explore:** Discover published articles and trending content.
- **Bookmarks:** Save blog posts for later reading.
- **User Profiles:** View and manage user profiles.
- **Following:** Follow other users and discover their content.
- **Search:** Search and explore blog content.
- **Rich Text Editor:** Create formatted blog content using Quill.
- **AI Chatbot:** AI-powered assistance through Gemini integration.
- **Admin Dashboard:** Administrative functionality for managing the platform.
- **Dark Mode:** Switch between light and dark themes.
- **Reading Time:** Estimate the time required to read articles.
- **Social Sharing:** Share blog posts through supported social platforms.
- **Contact:** Contact functionality with backend email integration.
- **Responsive Design:** User-friendly interface across desktop and mobile devices.

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite 8 | Build tooling and development server |
| React Router 7 | Client-side routing |
| Framer Motion | UI animations |
| React Icons | Icon library |
| React Helmet Async | Page metadata |
| @react-oauth/google | Google Sign-In integration |
| Axios | HTTP requests |
| Zustand | State management |
| Quill | Rich text editing |
| React Quill New | React rich text editor integration |
| React Share | Social sharing |
| date-fns | Date utilities |
| Lodash IsEqual | Deep equality comparison |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | Backend framework |
| Mongoose 9 | MongoDB object data modeling |
| MongoDB Atlas | Database hosting |
| JSON Web Token | Authentication |
| bcryptjs | Password hashing |
| Google Auth Library | Google credential verification |
| Helmet | HTTP security headers |
| Express Rate Limit | Request rate limiting |
| Express Mongo Sanitize | MongoDB query sanitization |
| Express Validator | Request validation |
| Multer | File upload handling |
| Cloudinary | Image and media management |
| Nodemailer | Email delivery |
| dotenv | Environment configuration |

### External Integrations

| Service | Purpose |
|---|---|
| Google Identity Services | Google authentication |
| Google Gemini | AI-powered functionality |
| Cloudinary | Media storage and management |
| Email provider | Email communication |

## Application Architecture

Nimbus Blogs follows a frontend-backend architecture.

```text
                 NIMBUS BLOGS
                       |
          +------------+------------+
          |                         |
      FRONTEND                   BACKEND
          |                         |
     React + Vite              Node.js + Express
          |                         |
        Vercel                    Render
                                    |
                         +----------+----------+
                         |          |          |
                      MongoDB    Cloudinary   External
                       Atlas                  Services
                         |
                      Mongoose
```

### How It Works

1. Users interact with the application through the React frontend.
2. The frontend communicates with the backend using HTTP API requests.
3. Express handles authentication, authorization, validation, and application logic.
4. Mongoose manages database operations with MongoDB Atlas.
5. External services provide Google authentication, AI functionality, image management, and email delivery.

## Project Structure

```text
Full-Stack-Project/
├── nimbus-blogs/
│   ├── backend/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── server.js
│   │   ├── package.json
│   │   └── README.md
│   │
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   ├── components/
│   │   │   ├── context/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── services/
│   │   │   ├── App.jsx
│   │   │   └── main.jsx
│   │   ├── index.html
│   │   ├── package.json
│   │   └── README.md
│   │
│   ├── package-lock.json
│   └── README.md
├── Docs
│   └── Project Documentation.pdf
└── .gitignore
```

## Deployment

Nimbus Blogs uses the following deployment infrastructure:

| Component | Hosting / Service |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Database ODM | Mongoose |
| Media management | Cloudinary |
| AI integration | Google Gemini |
| Email service | Nodemailer with configured email provider |

### Database Security

MongoDB Atlas network access is restricted using the outbound IP ranges provided by Render.

The Render IP ranges are configured in the MongoDB Atlas IP Access List

Unrestricted IPv4 access (`0.0.0.0/0`) has been removed.

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or an accessible MongoDB instance
- Google Cloud project for Google authentication
- Required external service credentials for Gemini, Cloudinary, and email functionality

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Full-Stack-Project-main/nimbus-blogs
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files in the frontend and backend directories.

Use the frontend and backend README files for the required environment configuration.

Never commit environment files or expose private credentials.

### 5. Start the Backend

```bash
cd backend
npm run dev
```

### 6. Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend development server will display its local URL in the terminal.

## Documentation

Detailed technical documentation is available in the respective application directories.

- **[Frontend Documentation](./nimbus-blogs/frontend/README.md)** — Frontend architecture, dependencies, components, setup, and configuration.
- **[Backend Documentation](./nimbus-blogs/backend/README.md)** — Backend architecture, API routes, authentication, database models, security, and deployment.
- **[Detailed Project Documentation (PDF)](./Docs/Project%20Documentation.pdf)**

## Security Considerations

Nimbus Blogs incorporates several security measures:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Google credential verification on the backend.
- Protected routes and administrative authorization.
- Request validation and MongoDB query sanitization.
- HTTP security headers using Helmet.
- API rate limiting.
- Environment-based secret management.
- Restricted MongoDB Atlas network access.

## License

Refer to the repository's license information for applicable usage and distribution terms.

## Acknowledgements

Nimbus Blogs is built using the JavaScript ecosystem and integrates several open-source libraries and external services, including React, Express, MongoDB, Google Gemini, Cloudinary, and other supporting technologies.

---

**Nimbus Blogs — Write. Explore. Connect.**
