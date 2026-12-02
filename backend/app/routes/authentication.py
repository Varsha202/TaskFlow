import sqlite3
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import create_access_token, get_current_user, verify_password
from app.database import get_db
from app.models import format_user_row, get_user_by_email
from app.schemas import LoginRequest, TokenResponse, UserResponse

router = APIRouter()


@router.post("/login", response_model=TokenResponse, summary="Authenticate user and return JWT")
def login(credentials: LoginRequest, conn: sqlite3.Connection = Depends(get_db)):
    user_row = get_user_by_email(conn, credentials.email)
    if not user_row or not verify_password(credentials.password, user_row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    user = format_user_row(user_row)
    access_token = create_access_token(user)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.post("/logout", summary="Log out current session")
def logout(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {"message": f"Logged out {current_user['email']} successfully."}


@router.get("/me", response_model=UserResponse, summary="Get authenticated user profile")
def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user
