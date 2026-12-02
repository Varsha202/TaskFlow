# TaskFlow

## About
TaskFlow is a simple, role-based team and individual task management application. It provides separate login experiences and dashboards for a **Team Lead** and **Team Members**, allowing the Team Lead to assign and monitor work across the team while members track and update their own assigned tasks.

## Features
- Separate Team Lead and Team Member login with JWT authentication and bcrypt password hashing.
- Team Lead dashboard with team-wide productivity statistics and charts.
- Team Overview table and Member Details view to monitor every member's task flow.
- Team Member dashboard showing only the logged-in member's assigned tasks.
- Task assignment by Team Lead and full CRUD operations with delete confirmation.
- Status (`To Do`, `In Progress`, `Done`) and priority (`Low`, `Medium`, `High`) management.
- Combined search and multi-criteria filters (status, priority, member, due date, overdue).
- Automatic overdue detection (`due_date < today` and `status != Done`).
- Interactive Kanban board with drag-and-drop and dropdown status controls.

## Technology Stack
- **Frontend:** React 18, Vite, JavaScript, plain CSS, native `fetch`
- **Backend:** Python, FastAPI, Pydantic, Uvicorn, PyJWT, bcrypt
- **Database:** SQLite (`sqlite3`)
- **Testing:** Pytest (backend), Vitest + React Testing Library (frontend)

## Project Structure
```text
TaskFlow/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── authentication.py
│   │   │   ├── dashboard.py
│   │   │   ├── tasks.py
│   │   │   └── team.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_dashboard.py
│   │   ├── test_permissions.py
│   │   └── test_tasks.py
│   ├── .env.example
│   ├── pytest.ini
│   ├── requirements.txt
│   └── seed.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Requirements
- Python 3.11 or higher
- Node.js 18 or higher
- npm 9 or higher

## How to Run

### Backend (Windows PowerShell)
1. Open a terminal in the `backend` folder:
   ```powershell
   cd "c:\Users\VARSHA\OneDrive\Documents\TASK FLOW\TaskFlow\backend"
   ```
2. Create and activate a virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
3. Install Python dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Create your local `.env` file:
   ```powershell
   Copy-Item .env.example .env
   ```
5. Initialize the SQLite database and seed the Team Lead and sample member accounts:
   ```powershell
   python seed.py
   ```
6. Start the FastAPI server:
   ```powershell
   python -m uvicorn app.main:app --reload
   ```
   The backend runs at `http://127.0.0.1:8000`.

### Frontend (Windows PowerShell)
1. Open a second terminal in the `frontend` folder:
   ```powershell
   cd "c:\Users\VARSHA\OneDrive\Documents\TASK FLOW\TaskFlow\frontend"
   ```
2. Create your local `.env` file:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Install dependencies:
   ```powershell
   npm.cmd install
   ```
4. Start the Vite development server:
   ```powershell
   npm.cmd run dev
   ```
   Open `http://localhost:5173` in your browser.

### Running Tests
- **Backend tests:**
  ```powershell
  cd "c:\Users\VARSHA\OneDrive\Documents\TASK FLOW\TaskFlow\backend"
  python -m pytest -v
  ```
- **Frontend tests:**
  ```powershell
  cd "c:\Users\VARSHA\OneDrive\Documents\TASK FLOW\TaskFlow\frontend"
  npm.cmd test
  ```

## Login Details
Running `python seed.py` inside `backend/` initializes `taskflow.db` and creates development-only demo accounts (change or replace these credentials before sharing any local environment):

- **Team Lead (seeded initial account):**
  - Email: `lead@taskflow.local`
  - Password: `LeadPassword123!`
- **Team Members (development-only sample accounts):**
  - Email: `alice@taskflow.local` / Password: `MemberPassword123!`
  - Email: `bob@taskflow.local` / Password: `MemberPassword123!`
  - Email: `charlie@taskflow.local` / Password: `MemberPassword123!`

Public Team Lead registration is disabled. New Team Members can be added directly by the Team Lead from the **Add Member** option in the sidebar or **Team Overview**.

## Application Workflow
1. **Sign In:** Both Team Lead and Team Members log in on the same login screen using email and password. The backend verifies credentials and returns a JWT token.
2. **Team Lead Flow:** Redirects to `/team-lead/dashboard`. The Team Lead can add new members, create tasks assigned to specific members, edit or delete tasks, inspect per-member progress in **Team Overview** and **Member Details**, and manage work across the **Kanban Board**.
3. **Team Member Flow:** Redirects to `/member/dashboard`. Members only see tasks assigned to them, can filter/search their task list, inspect due dates and overdue indicators, and update task status (`To Do`, `In Progress`, `Done`) in **My Tasks** or on the **Kanban Board**.

## Future Improvements
- Add task comments or activity history logs.
- Support password reset / profile password change for team members.
- Add CSV export for team productivity reports.
