# TaskFlow – Individual Lightweight Task Manager

> A fast, minimal, responsive, single-user task management application built with FastAPI, SQLite, React, and Tailwind CSS.

[![Repository](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/Varsha202/TaskFlow)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?logo=react)](https://react.dev/)
[![Database](https://img.shields.io/badge/Database-SQLite%203-003B57?logo=sqlite)](https://www.sqlite.org/)

---

## 1. Project Overview & Repository

- **Repository**: [https://github.com/Varsha202/TaskFlow](https://github.com/Varsha202/TaskFlow)
- **Target Audience**: Individuals seeking a streamlined, high-performance task management experience without the complexity of multi-tenant enterprise software or external database server maintenance.

---

## 2. Visual Walkthrough & Screenshots

Here is a visual overview of TaskFlow's main flows:

### A. Analytics Dashboard
Real-time task completion gauge, status distribution donut chart, priority distribution bar chart, and upcoming due date feeds.
![Dashboard](docs/screenshots/dashboard.png)

### B. All Tasks Table (Multi-criteria Filtering & Instant Search)
Complete task catalog featuring live title search, combined status/priority filters, overdue badges, and instant status updates.
![All Tasks](docs/screenshots/all_tasks.png)

### C. Interactive Kanban Board
Visual workflow management across `To Do`, `In Progress`, and `Done` with drag-and-drop support.
![Kanban Board](docs/screenshots/kanban.png)

### D. Focused Task Queue (My Tasks)
High-priority focus view with quick actions to complete, edit, or adjust tasks.
![My Tasks](docs/screenshots/my_tasks.png)

---

## 3. Key Features

- **Full Task CRUD**: Create, view, edit, and delete tasks with instant updates.
- **Dynamic Overdue Tracking**: Automatic calculation of overdue tasks using the rule:
  $$\text{is\_overdue} = (\text{due\_date} < \text{today}) \land (\text{status} \neq \text{"Done"})$$
- **Multi-criteria Filtering & Instant Search**: Filter by status, priority, and overdue status simultaneously, with real-time title search.
- **Interactive Kanban Board**: Three columns (`To Do`, `In Progress`, `Done`) with native drag-and-drop and fallback status dropdown selectors.
- **Visual Analytics Dashboard**:
  - 4 key statistic cards (Total Tasks, To Do, In Progress, Completed).
  - Task completion percentage gauge.
  - Interactive status distribution donut chart.
  - Priority distribution bar chart.
  - Quick-glance feeds for recently created tasks and upcoming due dates.
- **Robust Validation**: Server-side and client-side validation ensuring title presence, whitespace stripping, and strict enumerated statuses/priorities.
- **Safe SQLite Persistence**: Zero data loss across server restarts, supporting Render persistent disk storage.

---

## 3. Technology Stack

### Frontend
- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/)

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11+)
- **ORM & Database**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) + SQLite
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/)
- **ASGI Server**: [Uvicorn](https://www.uvicorn.org/)
- **Testing**: [Pytest](https://docs.pytest.org/) + [FastAPI TestClient / HTTPX](https://www.python-httpx.org/)

### Deployment Targets
- **Frontend**: [Vercel](https://vercel.com/)
- **Backend**: [Render](https://render.com/) with Persistent Disk mounted at `/var/data`

---

## 4. Architecture Diagram

```
+-------------------------------------------------------------+
|                     User Browser / Client                   |
|  - React SPA (Vite + Tailwind CSS + Lucide + Recharts)      |
+------------------------------+------------------------------+
                               |
                               | REST API (JSON / HTTP)
                               v
+-------------------------------------------------------------+
|                      FastAPI Backend                        |
|  - CORS Middleware & Centralized Error Handler              |
|  - Pydantic Request / Response Schema Validation            |
|  - Task & Dashboard Business Services                       |
+------------------------------+------------------------------+
                               |
                               | SQLAlchemy ORM 2.0
                               v
+-------------------------------------------------------------+
|                       SQLite Database                       |
|  - Local Dev: taskflow.db                                   |
|  - Production: /var/data/taskflow.db (Render Disk)          |
+-------------------------------------------------------------+
```

---

## 5. Project Folder Structure

```
TaskFlow/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── dashboard.py       # GET /api/dashboard/stats
│   │   │       └── tasks.py           # CRUD /api/tasks endpoints
│   │   ├── core/
│   │   │   └── config.py              # Pydantic Settings & CORS config
│   │   ├── database/
│   │   │   └── connection.py          # SQLAlchemy engine, session & auto-init
│   │   ├── models/
│   │   │   └── task.py                # Task DB model
│   │   ├── schemas/
│   │   │   └── task_schema.py         # Pydantic request/response schemas
│   │   ├── services/
│   │   │   ├── dashboard_service.py   # Aggregations, percentages, charts data
│   │   │   └── task_service.py        # CRUD queries & filtering logic
│   │   ├── utils/
│   │   │   └── date_utils.py          # UTC dates & overdue logic
│   │   └── main.py                    # FastAPI entrypoint & lifecycle
│   ├── tests/
│   │   ├── conftest.py                # In-memory SQLite fixture & TestClient
│   │   ├── test_dashboard.py          # Dashboard statistics calculation tests
│   │   ├── test_tasks.py              # CRUD, overdue, and filtering tests
│   │   └── test_validation.py         # Input validation & whitespace tests
│   ├── .env.example                   # Backend environment sample
│   ├── pytest.ini                     # Pytest path configuration
│   └── requirements.txt               # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                # Loading, EmptyState, Toast
│   │   │   ├── dashboard/             # StatCard, TaskCharts, RecentTasks
│   │   │   ├── kanban/                # KanbanBoard, KanbanColumn
│   │   │   ├── layout/                # Header, Sidebar, Layout
│   │   │   └── tasks/                 # TaskTable, TaskForm, TaskModal, TaskFilters, TaskCard, DeleteConfirmation
│   │   ├── hooks/
│   │   │   └── useTasks.js            # Task state management & API hooks
│   │   ├── pages/
│   │   │   ├── AllTasks.jsx           # Full table view with filters
│   │   │   ├── Dashboard.jsx          # Statistics & visualizations
│   │   │   ├── Kanban.jsx             # Drag & drop Kanban columns
│   │   │   └── MyTasks.jsx            # Focused queue view
│   │   ├── services/
│   │   │   ├── api.js                 # Axios instance with interceptors
│   │   │   └── taskService.js         # API integration endpoints
│   │   ├── tests/
│   │   │   ├── setup.js               # Jest-DOM & ResizeObserver setup
│   │   │   ├── dateUtils.test.js      # Unit tests for date logic
│   │   │   ├── TaskForm.test.jsx      # Form validation unit tests
│   │   │   └── TaskTable.test.jsx     # Table rendering & interaction tests
│   │   ├── utils/
│   │   │   ├── dateUtils.js           # Date formatting & overdue calculation
│   │   │   └── taskUtils.js           # Status & priority badges/colors
│   │   ├── App.jsx                    # Root application component
│   │   ├── index.css                  # Tailwind directives & styles
│   │   └── main.jsx                   # React DOM root
│   ├── .env.example                   # Frontend environment sample
│   ├── index.html                     # HTML template
│   ├── package.json                   # Frontend npm dependencies
│   ├── postcss.config.js              # PostCSS config
│   ├── tailwind.config.js             # Tailwind CSS design system config
│   ├── vercel.json                    # Vercel deployment & rewrite config
│   └── vite.config.js                 # Vite + Vitest config
├── .gitignore                         # Git exclusion rules
├── render.yaml                        # Render Blueprint deployment config
├── vercel.json                        # Root Vercel SPA rewrite fallback
└── README.md                          # Project documentation
```

---

## 6. Prerequisites

- **Python**: Version 3.11 or higher
- **Node.js**: Version 18.0 or higher
- **npm**: Version 9.0 or higher
- **OS**: Windows (PowerShell), macOS, or Linux

---

## 7. Local Installation & Setup

Clone the repository and open the project directory in PowerShell:

```powershell
cd "c:\Users\VARSHA\OneDrive\Documents\TASK FLOW\TaskFlow"
```

### Backend Setup (Windows PowerShell)

1. Create a Python virtual environment (optional, or use existing):
```powershell
python -m venv backend/venv
.\backend\venv\Scripts\Activate.ps1
```

2. Install backend dependencies:
```powershell
python -m pip install -r backend/requirements.txt
```

3. Create the backend `.env` file:
```powershell
Copy-Item backend/.env.example backend/.env
```

4. Start the FastAPI backend server:
```powershell
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now running at `http://127.0.0.1:8000`.
Interactive API docs are available at `http://127.0.0.1:8000/docs`.

---

### Frontend Setup (Windows PowerShell)

In a second terminal window:

1. Install frontend dependencies:
```powershell
npm.cmd --prefix frontend install
```

2. Create the frontend `.env` file:
```powershell
Copy-Item frontend/.env.example frontend/.env
```

3. Start the Vite development server:
```powershell
npm.cmd --prefix frontend run dev
```

Open your browser at `http://localhost:5173`.

---

## 8. Environment Variable Configuration

### Backend (`backend/.env`)

| Variable | Default (Local) | Render Production Example | Purpose |
|---|---|---|---|
| `DATABASE_URL` | `sqlite:///./taskflow.db` | `sqlite:////var/data/taskflow.db` | Path to persistent SQLite DB file |
| `CORS_ORIGINS` | `http://localhost:5173` | `https://your-frontend.vercel.app` | Allowed CORS origins (comma-separated) |
| `ENVIRONMENT` | `development` | `production` | Deployment environment flag |

### Frontend (`frontend/.env`)

| Variable | Default (Local) | Production Example | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | `https://your-backend.onrender.com/api` | Backend base URL for Axios |

---

## 9. Database Setup, Migrations & Sample Data

TaskFlow uses SQLite paired with SQLAlchemy 2.0 ORM to remain lightweight, lightning-fast, and completely zero-maintenance.

### Automatic Database Initialization
No manual SQL scripts or migration steps are required for first-time setup:
- On FastAPI application startup (lifespan hook in `app/main.py`), `init_db()` is automatically invoked.
- SQLAlchemy inspects the target database (`taskflow.db` locally, or `/var/data/taskflow.db` on Render) and automatically creates all required tables, columns, indexes, and constraints if they do not yet exist.

### Seeding Sample Data
A dedicated seeding script is provided in `backend/seed.py` to immediately populate realistic sample tasks across all statuses (`To Do`, `In Progress`, `Done`), priorities (`High`, `Medium`, `Low`), and overdue states:

```powershell
# From the TaskFlow root directory
python backend/seed.py
```

### Production SQLite Storage on Render
Render instances have an ephemeral filesystem by default. To preserve tasks permanently:
1. Attach a **Render Persistent Disk** mounted at `/var/data` (1 GB size is more than sufficient).
2. Set the backend environment variable:
   ```env
   DATABASE_URL=sqlite:////var/data/taskflow.db
   ```
3. The backend automatically creates `/var/data` if missing and initializes all database tables (`init_db()`) before serving incoming requests.

---

## 10. API Specification

### Base URL: `/api`

| Method | Endpoint | Description | Query Parameters |
|---|---|---|---|
| `GET` | `/health` | Health check endpoint | None |
| `POST` | `/tasks` | Create a new task | None |
| `GET` | `/tasks` | Retrieve tasks with filters | `search`, `status`, `priority`, `overdue` |
| `GET` | `/tasks/{id}` | Retrieve a task by ID | None |
| `PUT` | `/tasks/{id}` | Update task fields | None |
| `DELETE` | `/tasks/{id}` | Delete a task | None |
| `GET` | `/dashboard/stats` | Retrieve aggregated dashboard stats | None |

### Sample Request: Create Task
`POST /api/tasks`
```json
{
  "title": "Deploy to Render",
  "description": "Configure persistent disk mounted at /var/data",
  "status": "In Progress",
  "priority": "High",
  "due_date": "2026-11-20"
}
```

### Sample Response:
```json
{
  "id": 1,
  "title": "Deploy to Render",
  "description": "Configure persistent disk mounted at /var/data",
  "status": "In Progress",
  "priority": "High",
  "due_date": "2026-11-20",
  "is_overdue": false,
  "created_at": "2026-11-12T10:00:00Z",
  "updated_at": "2026-11-12T10:00:00Z"
}
```

---

## 11. Automated Testing

### Run Backend Tests (Pytest)
Executes 14 unit and integration tests against an isolated in-memory SQLite database:
```powershell
$env:PYTHONPATH="backend"
python -m pytest backend/tests -v
```

### Run Frontend Tests (Vitest)
Executes 9 component and logic tests with React Testing Library:
```powershell
npm.cmd --prefix frontend test
```

### Build Production Frontend
Verifies production bundle generation without type or bundling errors:
```powershell
npm.cmd --prefix frontend run build
```

---

## 12. Deployment Guide

### A. Deploy Backend to Render

1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** > **Blueprint** and connect your GitHub repository (or choose **Web Service**).
3. If using manual Web Service creation:
   - **Environment**: `Python`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
4. Add Persistent Disk:
   - Go to the service's **Disks** tab.
   - Click **Add Disk**:
     - Name: `taskflow-data`
     - Mount Path: `/var/data`
     - Size: `1 GB`
5. Configure Environment Variables:
   - `DATABASE_URL`: `sqlite:////var/data/taskflow.db`
   - `ENVIRONMENT`: `production`
   - `CORS_ORIGINS`: `https://YOUR-APP.vercel.app`
6. Deploy the service. Note down your backend URL (e.g. `https://taskflow-backend.onrender.com`).

---

### B. Deploy Frontend to Vercel

1. Log in to your [Vercel Dashboard](https://vercel.com/).
2. Click **Add New...** > **Project** and import your GitHub repository.
3. In Project Settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend` (or select the `frontend` folder)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Configure Environment Variables:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://YOUR-BACKEND.onrender.com/api`
5. Click **Deploy**.
6. Copy your Vercel deployment domain and update the `CORS_ORIGINS` variable in Render.

---

## 13. Assumptions & Known Limitations

### Key Assumptions
1. **Single-User Focus**: Designed specifically as a personal productivity and daily task management cockpit for an individual user without the friction of authentication, passwords, or team workspaces.
2. **Standard Modern Desktop Browser**: Optimized for Chromium-based browsers, Firefox, and Safari on modern displays with responsive layout scaling down to mobile viewports.
3. **UTC Normalization**: All timestamps (`created_at`, `updated_at`) are captured and calculated in UTC to guarantee consistency across different time zones.

### Known Limitations
- **SQLite Concurrency**: SQLite handles single-writer concurrency with database-level locking. While perfect for individual users, a distributed database like PostgreSQL or MySQL should replace SQLite for high-throughput multi-user concurrent writes.
- **No Role-Based Access Control (RBAC)**: All operations operate under a single implicit administrator/owner identity.
- **Attachment Storage**: Currently supports text-based task descriptions; binary attachments and file uploads are not supported in the initial release.

---

## 14. Future Improvements

- Recurring task scheduling (e.g., daily, weekly).
- Subtasks / checklist items within individual tasks.
- Dark mode theme toggle.
- Keyboard shortcuts for rapid task creation (`N`) and search focus (`/`).
- Export tasks to CSV / JSON format.

---

## 15. License

MIT License. Free for personal and commercial use.

