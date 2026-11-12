from datetime import date, datetime, timezone
from typing import Optional


def get_current_date() -> date:
    """Return today's date in UTC."""
    return datetime.now(timezone.utc).date()


def calculate_is_overdue(due_date: Optional[date], status: str, current_date: Optional[date] = None) -> bool:
    """
    Determine if a task is overdue:
    - Must have a due date.
    - due_date < current_date.
    - status != 'Done'.
    """
    if due_date is None:
        return False
    if status == "Done":
        return False

    today = current_date or get_current_date()
    return due_date < today
