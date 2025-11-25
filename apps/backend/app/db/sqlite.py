# apps/backend/app/db/sqlite.py
from typing import Generator
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.db.base import Base

# --------------------------------------------------------------------
# Configuración de la base de datos
# --------------------------------------------------------------------
# Puedes cambiar a PostgreSQL u otra BD con la variable de entorno DATABASE_URL
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./campus_ai.db")

# Para SQLite se necesita connect_args especial
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},  # necesario para SQLite + FastAPI
    )
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# --------------------------------------------------------------------
# Dependencia para inyectar la sesión en los endpoints (get_db)
# --------------------------------------------------------------------
def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------------------------
# init_db: crea tablas y datos de ejemplo (usuarios, FAQ, etc.)
# --------------------------------------------------------------------
def init_db() -> None:
    # Importamos aquí para evitar imports circulares
    from app.db import models           # registra todos los modelos (User, File, FAQ, etc.)
    from app.models.user import User
    from app.models.faq import FAQ      # 👈 si aún no existe este archivo hay que crearlo
    from passlib.context import CryptContext

    # Crear todas las tablas definidas en los modelos
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

        # -------------------------
        # Semilla de usuarios demo
        # -------------------------
        users_count = db.query(User).count()
        if users_count == 0:
            prof = User(
                email="profesor@example.com",
                password=pwd_context.hash("1234"),  # contraseña hasheada
                role="profesor",
            )

            alum = User(
                email="alumno@example.com",
                password=pwd_context.hash("1234"),  # contraseña hasheada
                role="alumno",
            )

            db.add_all([prof, alum])
            db.commit()

        # -------------------------
        # Semilla de FAQ demo
        # -------------------------
        faq_count = db.query(FAQ).count()
        if faq_count == 0:
            demo_faqs = [
                FAQ(
                    pregunta="¿Qué es Campus IA?",
                    respuesta=(
                        "Campus IA es una plataforma que permite a alumnos y profesores "
                        "compartir archivos, chatear con un asistente y gestionar la información del curso."
                    ),
                ),
                FAQ(
                    pregunta="¿Cómo subo un archivo como profesor?",
                    respuesta=(
                        "Ingresa con tu cuenta de profesor, ve a la sección 'Archivos' "
                        "y utiliza el botón de subida para seleccionar el documento desde tu computador."
                    ),
                ),
                FAQ(
                    pregunta="¿Puedo hacer preguntas al chatbot sobre mis apuntes?",
                    respuesta=(
                        "Sí. Una vez que los archivos del curso han sido indexados, "
                        "el chatbot puede responder preguntas sobre su contenido."
                    ),
                ),
            ]
            db.add_all(demo_faqs)
            db.commit()

    finally:
        db.close()
