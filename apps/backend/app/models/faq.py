# apps/backend/app/models/faq.py

from sqlalchemy import Column, Integer, String, Text
from app.db.base import Base


class FAQ(Base):
    __tablename__ = "faq"

    id = Column(Integer, primary_key=True, index=True)
    pregunta = Column(String(300), nullable=False)
    respuesta = Column(Text, nullable=False)
