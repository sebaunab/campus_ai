# apps/backend/app/main.py
from pathlib import Path
from app.routers import health, chat, files, auth
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.routers import health, chat, files, auth
from app.core.config import settings
from app.db.sqlite import init_db
from app.routers import health, chat, files, auth


def create_app() -> FastAPI:
    app = FastAPI(title=settings.APP_NAME)

    # ---------------- CORS ----------------
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # -------------- Base de datos --------------
    # Crea tablas (users, files, etc.) y usuarios demo si no existen
    init_db()

      # -------------- Rutas API ------------------
    app.include_router(health.router, prefix=settings.API_PREFIX)
    app.include_router(chat.router,   prefix=settings.API_PREFIX)
    app.include_router(files.router,  prefix=settings.API_PREFIX)
    app.include_router(auth.router,   prefix=f"{settings.API_PREFIX}/auth")
    app.include_router(files.router, prefix=settings.API_PREFIX)   # /api

    # 👇 Aquí agregamos /auth sobre el prefix general (/api)
    app.include_router(auth.router,   prefix=f"{settings.API_PREFIX}/auth")
    # -------------- Archivos estáticos ---------
    base_dir = Path(__file__).resolve().parent.parent  # .../backend/app/..
    files_dir = base_dir / "storage"
    files_dir.mkdir(exist_ok=True)

    app.mount("/files", StaticFiles(directory=files_dir), name="files")

    return app


app = create_app()
