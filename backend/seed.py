"""Database initialization and seeding script for TaskFlow 2.0 (development-only demo accounts)."""
import os
import sys
from datetime import timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.auth import hash_password
from app.database import get_connection, init_db
from app.models import (
    create_task,
    create_user,
    get_current_date,
    get_user_by_email,
)

DEMO_TEAM_LEAD = {
    "name": "Alex Morgan",
    "email": "lead@taskflow.local",
    "password": "LeadPassword123!",
    "role": "TEAM_LEAD",
}

DEMO_TEAM_MEMBERS = [
    {
        "name": "Alice Johnson",
        "email": "alice@taskflow.local",
        "password": "MemberPassword123!",
        "role": "TEAM_MEMBER",
    },
    {
        "name": "Bob Smith",
        "email": "bob@taskflow.local",
        "password": "MemberPassword123!",
        "role": "TEAM_MEMBER",
    },
    {
        "name": "Charlie Patel",
        "email": "charlie@taskflow.local",
        "password": "MemberPassword123!",
        "role": "TEAM_MEMBER",
    },
]


def seed_database() -> None:
    init_db()
    conn = get_connection()
    try:
        # 1. Seed Team Lead (idempotent)
        lead = get_user_by_email(conn, DEMO_TEAM_LEAD["email"])
        if not lead:
            lead = create_user(
                conn=conn,
                name=DEMO_TEAM_LEAD["name"],
                email=DEMO_TEAM_LEAD["email"],
                password_hash=hash_password(DEMO_TEAM_LEAD["password"]),
                role=DEMO_TEAM_LEAD["role"],
            )
            print(f"Created Team Lead: {lead['email']}")
        else:
            lead = dict(lead)
            print(f"Team Lead already exists: {lead['email']}")

        # 2. Seed Demo Team Members (idempotent)
        members_by_email = {}
        for member_data in DEMO_TEAM_MEMBERS:
            existing = get_user_by_email(conn, member_data["email"])
            if not existing:
                created = create_user(
                    conn=conn,
                    name=member_data["name"],
                    email=member_data["email"],
                    password_hash=hash_password(member_data["password"]),
                    role=member_data["role"],
                )
                members_by_email[member_data["email"]] = created
                print(f"Created Team Member: {created['email']}")
            else:
                members_by_email[member_data["email"]] = dict(existing)

        # 3. Seed Sample Tasks if none exist yet
        existing_tasks = conn.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]
        if existing_tasks == 0:
            today = get_current_date()
            sample_tasks = [
                {
                    "title": "Design SQLite schema and foreign keys",
                    "description": "Create users and tasks tables with proper constraints.",
                    "status": "Done",
                    "priority": "High",
                    "due_date": (today - timedelta(days=3)).isoformat(),
                    "assigned_to": members_by_email["alice@taskflow.local"]["id"],
                },
                {
                    "title": "Implement JWT login endpoint",
                    "description": "Verify hashed passwords and issue signed access tokens.",
                    "status": "In Progress",
                    "priority": "High",
                    "due_date": (today + timedelta(days=2)).isoformat(),
                    "assigned_to": members_by_email["alice@taskflow.local"]["id"],
                },
                {
                    "title": "Fix overdue badge contrast in task table",
                    "description": "Ensure overdue due dates stand out clearly.",
                    "status": "To Do",
                    "priority": "Medium",
                    "due_date": (today - timedelta(days=2)).isoformat(),  # Overdue
                    "assigned_to": members_by_email["alice@taskflow.local"]["id"],
                },
                {
                    "title": "Build Team Overview analytics table",
                    "description": "Show per-member totals, completed, and overdue counts.",
                    "status": "In Progress",
                    "priority": "High",
                    "due_date": (today + timedelta(days=1)).isoformat(),
                    "assigned_to": members_by_email["bob@taskflow.local"]["id"],
                },
                {
                    "title": "Update Kanban board status dropdown",
                    "description": "Support moving cards cleanly between columns.",
                    "status": "To Do",
                    "priority": "Low",
                    "due_date": (today + timedelta(days=5)).isoformat(),
                    "assigned_to": members_by_email["bob@taskflow.local"]["id"],
                },
                {
                    "title": "Audit role-based endpoint permissions",
                    "description": "Verify Team Members cannot access Team Lead endpoints.",
                    "status": "To Do",
                    "priority": "High",
                    "due_date": (today - timedelta(days=1)).isoformat(),  # Overdue
                    "assigned_to": members_by_email["charlie@taskflow.local"]["id"],
                },
                {
                    "title": "Write Pytest integration tests",
                    "description": "Cover authentication, permissions, and overdue rules.",
                    "status": "Done",
                    "priority": "Medium",
                    "due_date": (today - timedelta(days=4)).isoformat(),
                    "assigned_to": members_by_email["charlie@taskflow.local"]["id"],
                },
            ]

            for item in sample_tasks:
                create_task(
                    conn=conn,
                    title=item["title"],
                    description=item["description"],
                    status=item["status"],
                    priority=item["priority"],
                    due_date=item["due_date"],
                    assigned_to=item["assigned_to"],
                    created_by=lead["id"],
                )
            print(f"Seeded {len(sample_tasks)} sample tasks.")
        else:
            print(f"Tasks table already has {existing_tasks} tasks. Skipping sample tasks.")

        print("Database initialization and seeding complete.")
    finally:
        conn.close()


if __name__ == "__main__":
    seed_database()
