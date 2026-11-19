"""Sample data seeding script for TaskFlow database."""
import os
import sys
from datetime import date, datetime, timedelta, timezone

# Add backend directory to sys.path so app imports work
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import SessionLocal, init_db
from app.models.task import Task

SAMPLE_TASKS = [
    {
        "title": "Set up CI/CD deployment on Render",
        "description": "Configure Render blueprint and auto-deployment from GitHub main branch.",
        "status": "Done",
        "priority": "High",
        "due_date": date.today() - timedelta(days=5),
    },
    {
        "title": "Configure SQLite Persistent Disk",
        "description": "Mount persistent storage at /var/data for zero data loss across deployments.",
        "status": "Done",
        "priority": "High",
        "due_date": date.today() - timedelta(days=3),
    },
    {
        "title": "Implement Interactive Kanban Board",
        "description": "Add 3-column drag-and-drop board with smooth state persistence.",
        "status": "In Progress",
        "priority": "High",
        "due_date": date.today() + timedelta(days=2),
    },
    {
        "title": "Refine Analytics Dashboard Gauges",
        "description": "Add task completion gauge and Recharts donut and bar distribution charts.",
        "status": "In Progress",
        "priority": "Medium",
        "due_date": date.today() + timedelta(days=4),
    },
    {
        "title": "Submit Security & Compliance Audit",
        "description": "Perform dependency vulnerability scans and input sanitization checks.",
        "status": "To Do",
        "priority": "High",
        "due_date": date.today() - timedelta(days=2),  # Overdue task
    },
    {
        "title": "Add Keyboard Shortcuts (N for task, / for search)",
        "description": "Implement global hotkeys for faster power-user workflows.",
        "status": "To Do",
        "priority": "Low",
        "due_date": date.today() + timedelta(days=7),
    },
    {
        "title": "Export Tasks to CSV / JSON Format",
        "description": "Allow users to download their task history and analytics summary.",
        "status": "To Do",
        "priority": "Medium",
        "due_date": date.today() + timedelta(days=9),
    },
    {
        "title": "Finalize Project Submission Documentation",
        "description": "Include architecture diagrams, setup instructions, and screenshots.",
        "status": "To Do",
        "priority": "High",
        "due_date": date.today(),
    },
]


def seed_database():
    init_db()
    db = SessionLocal()
    try:
        existing_count = db.query(Task).count()
        print(f"Current tasks in database: {existing_count}")
        if existing_count > 0:
            print("Database already contains tasks. Adding sample tasks...")
        
        for item in SAMPLE_TASKS:
            # Check if task already exists by title
            exists = db.query(Task).filter(Task.title == item["title"]).first()
            if not exists:
                task = Task(
                    title=item["title"],
                    description=item["description"],
                    status=item["status"],
                    priority=item["priority"],
                    due_date=item["due_date"],
                    created_at=datetime.now(timezone.utc),
                    updated_at=datetime.now(timezone.utc),
                )
                db.add(task)
        db.commit()
        total_now = db.query(Task).count()
        print(f"Database successfully seeded! Total tasks now: {total_now}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
