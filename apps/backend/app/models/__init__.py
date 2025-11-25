# app/models/__init__.py

from app.models.user import User
# app/models/__init__.py
from app.db.sqlite import Base  # o from app.db.base import Base
from app.models.user import User
# 👇 AGREGA
from app.models.faq import FAQ

__all__ = ["User"]
