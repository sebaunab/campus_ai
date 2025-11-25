from datetime import datetime
from sqlalchemy import Column, Integer, Text, DateTime, String
from app.db.base import Base   # ⬅️ aquí estaba el problema


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)        # null si no hay usuario logueado
    role = Column(String(20), nullable=False, default="user")  # 'user' o 'assistant'
    question = Column(Text, nullable=False)         # pregunta del usuario
    answer = Column(Text, nullable=True)           # respuesta del chatbot
    created_at = Column(DateTime, default=datetime.utcnow)
