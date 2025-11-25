from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime

from app.db.sqlite import Base
from app.db.sqlite import get_db
from app.models.user import User
from app.models.models import FAQ
from app.routers.auth import get_current_user

router = APIRouter(prefix="/faq", tags=["faq"])

class FAQ(Base):
    __tablename__ = "faq"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(String(255), nullable=True) 
class FAQCreate(BaseModel):
    question: str
    answer: str


@router.post("/add")
def add_faq(body: FAQCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != "profesor":
        raise HTTPException(status_code=403, detail="Solo profesores pueden agregar respuestas")

    faq = FAQ(
        question=body.question,
        answer=body.answer,
        author_email=user.email
    )
    db.add(faq)
    db.commit()
    db.refresh(faq)

    return {"msg": "Respuesta agregada correctamente", "faq": faq}


@router.get("/list")
def list_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).all()
