import sqlite3
from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


def get_current_date() -> date:
    """Return today's date in UTC."""
    return datetime.now(timezone.utc).date()


def calculate_is_overdue(
    due_date_str: Optional[str],
    status: str,
    current_date: Optional[date] = None,
) -> bool:
    """
    A task is overdue when:
    - due_date exists
    - due_date < today
    - status != 'Done'
    """
    if not due_date_str or status == "Done":
        return False

    try:
        parsed_due = date.fromisoformat(str(due_date_str)[:10])
    except ValueError:
        return False

    today = current_date or get_current_date()
    return parsed_due < today


def format_user_row(row: Optional[sqlite3.Row]) -> Optional[Dict[str, Any]]:
    """Convert a SQLite user row to a dictionary without password_hash."""
    if not row:
        return None
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "created_at": row["created_at"],
    }


def format_task_row(row: sqlite3.Row) -> Dict[str, Any]:
    """Convert a SQLite task row (joined with user names) to an API dictionary."""
    keys = row.keys()
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"],
        "status": row["status"],
        "priority": row["priority"],
        "due_date": row["due_date"],
        "assigned_to": row["assigned_to"],
        "assigned_to_name": row["assigned_to_name"] if "assigned_to_name" in keys else None,
        "assigned_to_email": row["assigned_to_email"] if "assigned_to_email" in keys else None,
        "created_by": row["created_by"],
        "created_by_name": row["created_by_name"] if "created_by_name" in keys else None,
        "is_overdue": calculate_is_overdue(row["due_date"], row["status"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


# ---------------------------------------------------------------------------
# User queries
# ---------------------------------------------------------------------------

def get_user_by_email(conn: sqlite3.Connection, email: str) -> Optional[sqlite3.Row]:
    return conn.execute(
        "SELECT * FROM users WHERE LOWER(email) = LOWER(?)",
        (email.strip(),),
    ).fetchone()


def get_user_by_id(conn: sqlite3.Connection, user_id: int) -> Optional[Dict[str, Any]]:
    row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return format_user_row(row)


def get_team_members(conn: sqlite3.Connection) -> List[Dict[str, Any]]:
    rows = conn.execute(
        "SELECT id, name, email, role, created_at FROM users WHERE role = 'TEAM_MEMBER' ORDER BY name ASC"
    ).fetchall()
    return [format_user_row(r) for r in rows]


def create_user(
    conn: sqlite3.Connection,
    name: str,
    email: str,
    password_hash: str,
    role: str,
) -> Dict[str, Any]:
    now = utc_now_iso()
    cursor = conn.execute(
        """
        INSERT INTO users (name, email, password_hash, role, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (name.strip(), email.strip().lower(), password_hash, role, now),
    )
    conn.commit()
    return get_user_by_id(conn, cursor.lastrowid)


# ---------------------------------------------------------------------------
# Task queries
# ---------------------------------------------------------------------------

TASK_SELECT_BASE = """
    SELECT
        t.*,
        assignee.name AS assigned_to_name,
        assignee.email AS assigned_to_email,
        creator.name AS created_by_name
    FROM tasks t
    LEFT JOIN users assignee ON t.assigned_to = assignee.id
    LEFT JOIN users creator ON t.created_by = creator.id
"""


def get_tasks(
    conn: sqlite3.Connection,
    search: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    overdue: Optional[bool] = None,
    assigned_to: Optional[int] = None,
    due_date: Optional[str] = None,
) -> List[Dict[str, Any]]:
    conditions: List[str] = []
    params: List[Any] = []
    today_str = get_current_date().isoformat()

    if search and search.strip():
        conditions.append("LOWER(t.title) LIKE LOWER(?)")
        params.append(f"%{search.strip()}%")

    if status:
        conditions.append("t.status = ?")
        params.append(status)

    if priority:
        conditions.append("t.priority = ?")
        params.append(priority)

    if assigned_to is not None:
        conditions.append("t.assigned_to = ?")
        params.append(assigned_to)

    if due_date:
        conditions.append("t.due_date = ?")
        params.append(due_date)

    if overdue is True:
        conditions.append("(t.due_date IS NOT NULL AND t.due_date < ? AND t.status != 'Done')")
        params.append(today_str)
    elif overdue is False:
        conditions.append("(t.due_date IS NULL OR t.due_date >= ? OR t.status = 'Done')")
        params.append(today_str)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    query = f"{TASK_SELECT_BASE} {where_clause} ORDER BY t.created_at DESC, t.id DESC"
    rows = conn.execute(query, params).fetchall()
    return [format_task_row(row) for row in rows]


def get_task_by_id(conn: sqlite3.Connection, task_id: int) -> Optional[Dict[str, Any]]:
    row = conn.execute(
        f"{TASK_SELECT_BASE} WHERE t.id = ?",
        (task_id,),
    ).fetchone()
    return format_task_row(row) if row else None


def create_task(
    conn: sqlite3.Connection,
    title: str,
    description: Optional[str],
    status: str,
    priority: str,
    due_date: Optional[str],
    assigned_to: int,
    created_by: int,
) -> Dict[str, Any]:
    now = utc_now_iso()
    cursor = conn.execute(
        """
        INSERT INTO tasks (
            title, description, status, priority, due_date,
            assigned_to, created_by, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            title,
            description,
            status,
            priority,
            due_date,
            assigned_to,
            created_by,
            now,
            now,
        ),
    )
    conn.commit()
    return get_task_by_id(conn, cursor.lastrowid)


def update_task(
    conn: sqlite3.Connection,
    task_id: int,
    updates: Dict[str, Any],
) -> Optional[Dict[str, Any]]:
    existing = get_task_by_id(conn, task_id)
    if not existing:
        return None

    allowed_fields = {"title", "description", "status", "priority", "due_date", "assigned_to"}
    set_clauses: List[str] = []
    params: List[Any] = []

    for field, value in updates.items():
        if field in allowed_fields:
            set_clauses.append(f"{field} = ?")
            params.append(value)

    if not set_clauses:
        return existing

    set_clauses.append("updated_at = ?")
    params.append(utc_now_iso())
    params.append(task_id)

    conn.execute(
        f"UPDATE tasks SET {', '.join(set_clauses)} WHERE id = ?",
        params,
    )
    conn.commit()
    return get_task_by_id(conn, task_id)


def delete_task(conn: sqlite3.Connection, task_id: int) -> bool:
    cursor = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    return cursor.rowcount > 0


# ---------------------------------------------------------------------------
# Team overview & dashboard statistics
# ---------------------------------------------------------------------------

def _summarize_tasks(tasks: List[Dict[str, Any]]) -> Dict[str, Any]:
    total = len(tasks)
    todo = sum(1 for t in tasks if t["status"] == "To Do")
    in_progress = sum(1 for t in tasks if t["status"] == "In Progress")
    completed = sum(1 for t in tasks if t["status"] == "Done")
    overdue = sum(1 for t in tasks if t["is_overdue"])
    completion_percentage = round((completed / total) * 100, 1) if total > 0 else 0.0
    return {
        "total": total,
        "todo": todo,
        "in_progress": in_progress,
        "completed": completed,
        "overdue": overdue,
        "completion_percentage": completion_percentage,
    }


def get_team_overview(conn: sqlite3.Connection) -> List[Dict[str, Any]]:
    members = get_team_members(conn)
    all_tasks = get_tasks(conn)

    tasks_by_member: Dict[int, List[Dict[str, Any]]] = {m["id"]: [] for m in members}
    for task in all_tasks:
        if task["assigned_to"] in tasks_by_member:
            tasks_by_member[task["assigned_to"]].append(task)

    overview: List[Dict[str, Any]] = []
    for member in members:
        summary = _summarize_tasks(tasks_by_member[member["id"]])
        overview.append(
            {
                "id": member["id"],
                "name": member["name"],
                "email": member["email"],
                "created_at": member["created_at"],
                "total_assigned": summary["total"],
                "todo_count": summary["todo"],
                "in_progress_count": summary["in_progress"],
                "completed_count": summary["completed"],
                "overdue_count": summary["overdue"],
                "completion_percentage": summary["completion_percentage"],
            }
        )
    return overview


def get_member_tasks_detail(
    conn: sqlite3.Connection,
    member_id: int,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    due_date: Optional[str] = None,
    overdue: Optional[bool] = None,
    search: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    member = get_user_by_id(conn, member_id)
    if not member or member["role"] != "TEAM_MEMBER":
        return None

    all_member_tasks = get_tasks(conn, assigned_to=member_id)
    summary = _summarize_tasks(all_member_tasks)

    filtered_tasks = get_tasks(
        conn,
        search=search,
        status=status,
        priority=priority,
        due_date=due_date,
        overdue=overdue,
        assigned_to=member_id,
    )

    return {
        "member": member,
        "total_assigned": summary["total"],
        "todo_count": summary["todo"],
        "in_progress_count": summary["in_progress"],
        "completed_count": summary["completed"],
        "overdue_count": summary["overdue"],
        "completion_percentage": summary["completion_percentage"],
        "tasks": filtered_tasks,
    }


def _build_dashboard_payload(tasks: List[Dict[str, Any]]) -> Dict[str, Any]:
    summary = _summarize_tasks(tasks)
    today_str = get_current_date().isoformat()

    low_priority = sum(1 for t in tasks if t["priority"] == "Low")
    medium_priority = sum(1 for t in tasks if t["priority"] == "Medium")
    high_priority = sum(1 for t in tasks if t["priority"] == "High")

    status_distribution = [
        {"name": "To Do", "value": summary["todo"], "color": "#64748b"},
        {"name": "In Progress", "value": summary["in_progress"], "color": "#3b82f6"},
        {"name": "Done", "value": summary["completed"], "color": "#10b981"},
    ]

    priority_distribution = [
        {"name": "Low", "value": low_priority, "color": "#10b981"},
        {"name": "Medium", "value": medium_priority, "color": "#f59e0b"},
        {"name": "High", "value": high_priority, "color": "#ef4444"},
    ]

    recent_tasks = tasks[:5]
    upcoming_tasks = sorted(
        [
            t
            for t in tasks
            if t["due_date"] and t["due_date"] >= today_str and t["status"] != "Done"
        ],
        key=lambda t: t["due_date"],
    )[:5]

    return {
        "total_tasks": summary["total"],
        "todo_tasks": summary["todo"],
        "in_progress_tasks": summary["in_progress"],
        "completed_tasks": summary["completed"],
        "overdue_tasks": summary["overdue"],
        "high_priority_tasks": high_priority,
        "completion_percentage": summary["completion_percentage"],
        "status_distribution": status_distribution,
        "priority_distribution": priority_distribution,
        "recent_tasks": recent_tasks,
        "upcoming_tasks": upcoming_tasks,
    }


def get_lead_dashboard_stats(conn: sqlite3.Connection) -> Dict[str, Any]:
    members = get_team_members(conn)
    all_tasks = get_tasks(conn)
    payload = _build_dashboard_payload(all_tasks)
    payload["total_team_members"] = len(members)
    return payload


def get_member_dashboard_stats(conn: sqlite3.Connection, member_id: int) -> Dict[str, Any]:
    member_tasks = get_tasks(conn, assigned_to=member_id)
    return _build_dashboard_payload(member_tasks)
