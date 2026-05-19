# 🚀 Team Task Manager (Full-Stack SaaS)

A premium, enterprise-grade collaborative task management SaaS platform built with the MERN stack. Designed with a modern glassmorphism aesthetic, real-time synchronization, and advanced analytics.

---

## ✨ Features

### 🔐 Advanced Authentication
- **Secure Auth**: JWT-based login/signup with bcrypt password hashing.
- **Role-Based Access (RBAC)**: Distinct permissions for **Admins** and **Members**.
- **Password Strength Validation**: Enforced uppercase, numbers, and minimum length.
- **Duplicate Email Prevention**: Unique constraint on email field.
- **Real-Time Presence**: Track who is online/offline in real-time using WebSockets.
- **Multi-Tab Sync**: Automatic session synchronization across multiple browser tabs.
- **Protected Routes**: Both frontend route guards and backend JWT middleware.

### 📊 Professional Dashboard & Analytics
- **Live Analytics**: Real-time project and task statistics.
- **Summary Cards**: Total Projects, Total Tasks, Completed, Pending, and Overdue Tasks.
- **Visual Insights**: Interactive charts powered by Recharts:
  - **Pie Chart** — Task distribution by status (To Do, In Progress, Done).
  - **Bar Chart** — Task distribution by priority (Low, Medium, High).
  - **Area Chart** — Productivity trends over the last 14 days.
  - **Tasks Per User** — Admin view of workload across team members.
  - **Project Progress** — Completion percentage per project.

### 🛠️ Project & Task Management
- **Kanban Board**: Drag-and-drop workflow management with smooth animations.
- **Task Collaboration**: 
  - Real-time **Comments & Discussions** on every task.
  - **File Attachments**: Upload documents and assets directly to tasks.
- **Filtering & Search**: Instantly find tasks by title, priority, or status.
- **Sorting**: Sort tasks by date, priority, or status.
- **Pagination**: Server-side paginated task lists.
- **Deadline Management**: Track due dates with automated overdue indicators.
- **Task Status**: To Do → In Progress → Done.
- **Task Priority**: Low, Medium, High.

### 💬 Real-Time Collaboration
- **Team Chat**: Project-scoped real-time messaging via Socket.io.
- **Activity Logs**: A comprehensive history of all actions across the platform.
- **System Notifications**: Instant alerts for task assignments, chat messages, and status updates.
- **Online Presence**: See which team members are currently active.

### 🔒 Security
- **JWT Middleware**: Token-based authentication on all protected routes.
- **Password Hashing**: bcryptjs with salt rounds for secure storage.
- **Express Validator**: Input validation on signup, login, task, and project creation.
- **API Rate Limiting**: General API limiter (100 req/15min) and auth limiter (20 req/15min).
- **CORS Protection**: Configurable cross-origin resource sharing.
- **Centralized Error Handling**: Consistent error response format across all endpoints.
- **Secure Environment Variables**: Sensitive data stored in `.env` files.

### 🎨 Premium UI/UX
- **Glassmorphism Design**: Sleek, modern interface with backdrop-blur effects.
- **Theme Engine**: Complete **Light/Dark Mode** support with smooth transitions.
- **Framer Motion Animations**: Smooth page transitions and micro-interactions.
- **Fully Responsive**: Mobile-first design optimized for phones to 4K monitors.
- **Professional Typography**: Clean, modern font system.
- **Empty States**: Graceful handling when no data is available.
- **Loading States**: Spinner indicators on all async operations.

---

## 🛠️ Tech Stack

**Frontend:**
- React 19 (Vite)
- Tailwind CSS v4
- Redux Toolkit (State Management)
- React Hook Form (Form Handling)
- Framer Motion (Animations)
- Recharts (Data Visualization)
- @hello-pangea/dnd (Drag & Drop)
- Socket.io-client (Real-time)
- Axios (HTTP Client)
- Lucide React (Icons)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose (Database)
- JWT / jsonwebtoken (Authentication)
- bcryptjs (Password Hashing)
- Socket.io (Real-time Engine)
- Multer (File Uploads)
- Express Validator (Input Validation)
- Express Rate Limit (API Protection)
- Morgan (HTTP Logging)
- CORS & dotenv

---

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- MongoDB (Local or Atlas)

### 1. Clone and Install Dependencies
```bash
# Install all dependencies at once (from root)
npm run install-all

# Or manually:
cd server && npm install
cd ../client && npm install
```

### 2. Environment Variables
Create a `.env` file in the `server` directory:
```env
PORT=5001
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Seed Default Users
```bash
cd server
npm run seed
```
**Default Credentials:**
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@test.com` | `password123` |
| Member | `john@test.com` | `password123` |

### 4. Run the Application
```bash
# Start backend (from server directory)
npm run dev

# Start frontend (from client directory — separate terminal)
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API on `http://localhost:5001`.

---

## 🔌 REST API Endpoints

### Auth APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive JWT token |
| GET | `/api/auth/profile` | Private | Get current user profile |
| PUT | `/api/auth/updatedetails` | Private | Update user name/avatar |
| PUT | `/api/auth/updatepassword` | Private | Change password |

### Project APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/projects` | Private (Admin) | Create a new project |
| GET | `/api/projects` | Private | Get all projects for user |
| PUT | `/api/projects/:id` | Private (Admin) | Update a project |
| DELETE | `/api/projects/:id` | Private (Admin) | Delete a project |
| POST | `/api/projects/:id/members` | Private (Admin) | Add member via email |
| DELETE | `/api/projects/:id/members/:userId` | Private (Admin) | Remove a member |

### Task APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/tasks` | Private | Create a new task |
| GET | `/api/tasks` | Private | Get tasks (filter, search, sort, paginate) |
| PUT | `/api/tasks/:id` | Private | Update a task |
| DELETE | `/api/tasks/:id` | Private (Admin) | Delete a task |
| POST | `/api/tasks/:id/attachments` | Private | Upload file attachment |

### Dashboard API
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard/stats` | Private | Get full analytics data |

### Chat APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/chat/projects/:projectId/messages` | Private | Get project messages |
| POST | `/api/chat/projects/:projectId/messages` | Private | Send a message |

### Notification APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/notifications` | Private | Get user notifications |
| PUT | `/api/notifications/:id/read` | Private | Mark notification as read |
| PUT | `/api/notifications/read-all` | Private | Mark all as read |

### Activity APIs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/activities` | Private | Get activity logs |

---

## 🗄️ Database Design

### User Model
- `name` (String, required)
- `email` (String, required, unique, validated)
- `password` (String, required, min 6 chars, hashed with bcrypt)
- `role` (Enum: `admin` | `member`, default: `member`)
- `avatar` (String, default placeholder)
- `status` (Enum: `online` | `offline`)
- `lastLogin` (Date)
- Timestamps enabled

### Project Model
- `name` (String, required)
- `description` (String)
- `admin` (ObjectId → User, required)
- `members` (Array of ObjectId → User)
- `tasks` (Array of ObjectId → Task)
- Timestamps enabled

### Task Model
- `title` (String, required)
- `description` (String)
- `status` (Enum: `todo` | `in-progress` | `done`, default: `todo`)
- `priority` (Enum: `low` | `medium` | `high`, default: `medium`)
- `dueDate` (Date)
- `assignedTo` (ObjectId → User)
- `createdBy` (ObjectId → User)
- `project` (ObjectId → Project, required)
- `attachments` (Array of file metadata objects)
- Timestamps enabled

### Additional Models
- **Comment** — task-level discussions with `text`, `task`, `user` refs
- **Message** — project chat messages with `text`, `project`, `sender` refs
- **Activity** — audit logs with `action`, `project`, `task`, `user`, `details`
- **Notification** — user alerts with `type`, `title`, `message`, `read`, `project` refs

---

## 🚀 Deployment (Railway)

This application is designed to be deployed on **Railway**.

### 1. Setup on Railway
- Connect your GitHub repository to Railway.
- Railway will automatically detect the root `package.json` and use the `build` script.

### 2. Environment Variables
Add the following variables in the Railway dashboard:
- `NODE_ENV`: `production`
- `MONGO_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: A long, randomly generated secure string.
- `CLIENT_URL`: Your frontend production URL.
- `PORT`: `5001` (or let Railway assign one).

### 3. Build & Start
- **Build Command**: `npm run build`
- **Start Command**: `npm start`

The build script installs frontend dependencies, creates the production bundle, and installs backend dependencies. The start script runs the Express server which also serves the static frontend assets.

---

## ✅ Assignment Compliance Checklist

| # | Requirement | Implementation Detail | Status |
|---|:---|:---|:---:|
| 1 | **Authentication System** | JWT Signup/Login with bcrypt, persistent sessions, protected routes | ✅ |
| 2 | **Role-Based Access Control** | `admin` vs `member` roles enforced in middleware and controllers | ✅ |
| 3 | **Project Management** | Full CRUD, add/remove members via email, admin-only operations | ✅ |
| 4 | **Task Management** | CRUD, assign, filter, search, sort, status & priority tracking | ✅ |
| 5 | **Dashboard & Analytics** | Summary stats, Pie/Bar/Area charts, tasks per user, project progress | ✅ |
| 6 | **Drag-and-Drop Kanban** | @hello-pangea/dnd board with To Do, In Progress, Done columns | ✅ |
| 7 | **Real-Time Updates** | Socket.io for task updates, chat, notifications, and presence | ✅ |
| 8 | **Team Chat** | Project-scoped messaging with real-time delivery | ✅ |
| 9 | **Activity Logs** | Comprehensive audit trail for all CRUD actions | ✅ |
| 10 | **File Attachments** | Multer-based file upload for task attachments | ✅ |
| 11 | **Notifications** | System alerts for assignments, chat, and status changes | ✅ |
| 12 | **Comments on Tasks** | Threaded discussions on individual tasks | ✅ |
| 13 | **Pagination** | Server-side pagination with page/limit controls | ✅ |
| 14 | **Search & Filtering** | By title, status, priority, and assigned user | ✅ |
| 15 | **Dark/Light Mode** | Full theme engine with localStorage persistence | ✅ |
| 16 | **Mobile Responsive** | Mobile-first responsive layout for all screen sizes | ✅ |
| 17 | **Security** | Rate limiting, CORS, JWT middleware, input validation, error handling | ✅ |
| 18 | **REST API** | Complete RESTful endpoints for all resources | ✅ |
| 19 | **Database Design** | Normalized MongoDB schemas with relationships and timestamps | ✅ |
| 20 | **Deployment** | Railway-ready with production build & start scripts | ✅ |
| 21 | **Code Quality** | Modular architecture, async/await, proper comments, error boundaries | ✅ |

---

## 📂 Project Structure
```text
Team Task Manager/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── common/      # Shared components (NotificationsDropdown, etc.)
│   │   │   ├── dashboard/   # Dashboard-specific (ActivityFeed)
│   │   │   ├── layout/      # AppLayout, Navbar, Sidebar
│   │   │   ├── projects/    # ProjectModal, InviteMemberModal
│   │   │   └── tasks/       # TaskBoard, TaskModal, TaskDetailsModal
│   │   ├── pages/           # Route pages (Dashboard, Projects, Tasks, Chat, etc.)
│   │   ├── store/           # Redux Toolkit store & slices
│   │   ├── services/        # API client (Axios) & Socket.io config
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Theme engine & utility functions
│   │   └── assets/          # Static assets
│   ├── index.html
│   └── package.json
├── server/                  # Node.js backend (Express)
│   ├── controllers/         # Business logic (auth, project, task, dashboard, chat, etc.)
│   ├── models/              # Mongoose schemas (User, Project, Task, Message, etc.)
│   ├── routes/              # Express route definitions
│   ├── middleware/           # Auth, validation, rate limiting, error handling, upload
│   ├── config/              # Database connection (db.js)
│   ├── services/            # Service layer
│   ├── utils/               # Logger & shared utilities
│   ├── uploads/             # Uploaded file storage
│   ├── seed.js              # Database seeding script
│   ├── server.js            # Application entry point
│   └── package.json
└── package.json             # Root config for unified deployment
```

---

## 📄 License

This project is built for educational and portfolio purposes.
