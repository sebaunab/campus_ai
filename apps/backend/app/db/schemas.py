from datetime import datetime
from pydantic import BaseModel, EmailStr


# ---------- FILES ----------
class FileOut(BaseModel):
    id: int
    name: str
    ext: str
    category: str | None = None
    description: str | None = None
    size: int | None = None
    path: str

    class Config:
        orm_mode = True


# ---------- USERS ----------
class UserBase(BaseModel):
    email: EmailStr


class UserCreate(UserBase):
    password: str
    role: str


class UserLogin(UserBase):
    password: str


class UserOut(UserBase):
    id: int
    role: str

    class Config:
        orm_mode = True


# ---------- CHATBOT ----------
class ChatMessageBase(BaseModel):
    question: str
    answer: str | None = None


class ChatMessageCreate(ChatMessageBase):
    user_id: int | None = None


class ChatMessageRead(ChatMessageBase):
    id: int
    user_id: int | None
    role: str
    created_at: datetime

    class Config:
        orm_mode = True
