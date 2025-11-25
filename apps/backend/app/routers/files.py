# apps/backend/app/routers/files.py

from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.sqlite import get_db
from app.models.user import User
from app.routers.auth import get_current_user   # dependencia para validar JWT


# ------------------------------------------------------
# Router principal
# ------------------------------------------------------
router = APIRouter(prefix="/files", tags=["files"])

# Carpeta base donde están los PDFs y documentos subidos
STORAGE_DIR = Path(__file__).resolve().parents[2] / "storage"


# ------------------------------------------------------
# Esquema para listar archivos
# ------------------------------------------------------
class FileItem(BaseModel):
    id: int
    name: str
    url: str
    folder: str


# ------------------------------------------------------
# Listar todos los archivos (ruta pública)
# ------------------------------------------------------
@router.get(
    "/",
    response_model=List[FileItem],
    summary="Listar todos los archivos en storage",
)
def list_all_files() -> List[FileItem]:
    """
    Recorre la carpeta /storage y devuelve TODOS los archivos
    (en cualquier subcarpeta) en una lista plana.
    """
    STORAGE_DIR.mkdir(exist_ok=True)
    items: list[FileItem] = []
    i = 1

    for path in STORAGE_DIR.rglob("*"):
        if path.is_file():
            # ruta relativa respecto a /storage
            rel = path.relative_to(STORAGE_DIR)  # ej: "Mecanica/Syllabus.pdf"
            folder = rel.parent.as_posix() or "."  # "." si está en storage/
            url = f"/files/{rel.as_posix()}"       # coincide con app.mount("/files", ...)

            items.append(
                FileItem(
                    id=i,
                    name=path.name,
                    url=url,
                    folder=folder,
                )
            )
            i += 1

    return items


# ------------------------------------------------------
# Ruta protegida: información del usuario + prueba de token
# ------------------------------------------------------
@router.get(
    "/secure/files/my",
    summary="Prueba de ruta protegida con JWT",
)
def get_my_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Ruta protegida por JWT.
    Retorna los datos del usuario autenticado.
    """
    return {
        "message": "Ruta protegida OK",
        "user": {
            "id": current_user.id,
            "email": current_user.email,
            "role": current_user.role,
        },
    }
