from datetime import datetime, timedelta
from typing import Literal

import jwt
from jwt import PyJWTError
from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    status,
    Header,
)
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.db.sqlite import get_db
from app.models.user import User

# OJO: aquí NO va /api ni /auth, eso se agrega en main.py
router = APIRouter(tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ⚠️ En producción pásalo a variables de entorno
SECRET_KEY = "SUPER_SECRETO"
ALGORITHM = "HS256"


# --------- Schemas --------- #
class Register(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)
    role: Literal["alumno", "profesor"]


class Login(BaseModel):
    email: EmailStr
    password: str


# --------- Helpers JWT --------- #
def create_token(data: dict) -> str:
    payload = {
        "exp": datetime.utcnow() + timedelta(hours=8),
        **data,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# --------- REGISTER --------- #
@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Registrar un nuevo usuario",
)
def register(body: Register, db: Session = Depends(get_db)):
    if body.role not in ("alumno", "profesor"):
        raise HTTPException(status_code=400, detail="Rol inválido")

    existing_user = db.query(User).filter(User.email == body.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Usuario ya existe")

    hashed_password = pwd_context.hash(body.password)
    new_user = User(
        email=body.email,
        password=hashed_password,
        role=body.role,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "msg": "Usuario creado correctamente",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "role": new_user.role,
        },
    }


# --------- LOGIN --------- #
@router.post(
    "/login",
    summary="Login y generación de token JWT",
)
def login(body: Login, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="Usuario no encontrado")

    if not pwd_context.verify(body.password, user.password):
        raise HTTPException(status_code=400, detail="Contraseña incorrecta")

    token = create_token({"user_id": user.id, "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "role": user.role,
        },
    }


# --------- DEPENDENCIA: usuario actual --------- #
def get_current_user(
    authorization: str = Header(...),
    db: Session = Depends(get_db),
) -> User:
    """
    Lee el header Authorization: Bearer <token>,
    valida el JWT y devuelve el usuario de la BD.
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Formato de token inválido")

    token = authorization.split(" ", 1)[1]

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except PyJWTError:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    user_id = payload.get("user_id")
    if user_id is None:
        raise HTTPException(status_code=401, detail="Token sin user_id")

    user = db.query(User).get(user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")

    return user


# --------- RUTA PROTEGIDA DE PRUEBA --------- #
@router.get("/me", summary="Ver datos del usuario autenticado")
def read_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
    }
