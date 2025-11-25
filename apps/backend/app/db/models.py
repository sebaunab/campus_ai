# apps/backend/app/db/models.py
from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime, BigInteger
from app.db.base import Base

# Importamos modelos que ya están definidos en otros archivos
from app.models.user import User        # <- ya existe en app/models/user.py
from app.models.faq import FAQ          # <- ya existe en app/models/faq.py


class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    path = Column(String(500), nullable=False)
    content_type = Column(String(100), nullable=True)
    size_bytes = Column(BigInteger, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)


__all__ = ["User", "File", "FAQ"]
