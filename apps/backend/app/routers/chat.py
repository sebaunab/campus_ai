from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Literal, Optional
from pathlib import Path
from datetime import date
import unicodedata

from sqlalchemy.orm import Session
from app.db.sqlite import get_db
from app.services import chat_service

router = APIRouter()

# Base folder
STORAGE_DIR = Path(__file__).resolve().parents[2] / "storage"

# Ramo → Carpeta
COURSE_FOLDERS = {
    "mecanica": "Mecanica",
    "ciberseguridad": "Ciberseguridad",
    "fisica": "Fisica",
    "matematica": "Matematica",
    "proyecto_titulo": "Proyecto de titulo",
    "seminario": "Seminario de Licenciatura",
    "universidad": "Universidad",
    "practica_ii": "Practica II",
}

# Sinónimos / alias
COURSE_ALIASES = {
    "mecanica": ["mecanica", "mecánica", "mec"],
    "ciberseguridad": ["ciberseguridad", "cyberseguridad", "ciber", "cyber", "soc"],
    "fisica": ["fisica", "física"],
    "matematica": ["matematica", "matemática", "mate"],
    "proyecto_titulo": ["proyecto de titulo", "proyecto de título", "proyecto", "titulo"],
    "seminario": ["seminario de licenciatura", "seminario", "licenciatura"],
    "universidad": ["universidad", "uni", "u"],
    "practica_ii": ["practica ii", "práctica ii", "practica 2", "práctica 2"],
}

# Descripciones de cada ramo
COURSE_INFO = {
    "mecanica": (
        "El ramo de Mecánica estudia el movimiento de los cuerpos, las fuerzas que lo producen y los "
        "principios físicos que explican el equilibrio, la energía y el trabajo en sistemas dinámicos."
    ),
    "ciberseguridad": (
        "El ramo de Ciberseguridad aborda la protección de sistemas, redes y datos frente a amenazas "
        "digitales. Incluye temas como malware, criptografía, hacking ético, gestión de incidentes y "
        "seguridad en la nube."
    ),
    "fisica": (
        "El ramo de Física explora las leyes fundamentales que gobiernan la materia, la energía y el "
        "universo. Incluye temas de movimiento, electricidad, magnetismo y ondas."
    ),
    "matematica": (
        "El ramo de Matemática desarrolla habilidades de análisis lógico y resolución de problemas "
        "a través de funciones, derivadas, integrales y álgebra lineal."
    ),
    "proyecto_titulo": (
        "El Proyecto de Título es una asignatura integradora donde los estudiantes aplican sus "
        "conocimientos para resolver un problema real o desarrollar una propuesta tecnológica."
    ),
    "seminario": (
        "El Seminario de Licenciatura fomenta la investigación académica y la comunicación científica "
        "mediante la elaboración de trabajos y presentaciones en torno a un tema especializado."
    ),
    "universidad": (
        "La asignatura Universidad y Sociedad busca desarrollar habilidades blandas, reflexión crítica "
        "y compromiso ético con la comunidad universitaria."
    ),
    "practica_ii": (
        "La Práctica II corresponde a la experiencia profesional del estudiante en terreno, aplicando "
        "competencias técnicas y blandas en un contexto real de trabajo."
    ),
}

# 📅 Calendario de evaluaciones 2025 (por ramo)
COURSE_TESTS = {
    # … (DEJA AQUÍ TODO TAL COMO LO TENÍAS, NO LO CAMBIO) …
    # TODO tu diccionario COURSE_TESTS completo
}


# ---------- Modelos ----------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]


class ChatReply(BaseModel):
    reply: str
    hits: list[dict] = []

    next_test: Optional[dict] = None
    all_tests: list[dict] = []


# -------------------- helpers --------------------
def normalize(text: str) -> str:
    text = text.lower()
    return "".join(
        c for c in unicodedata.normalize("NFD", text)
        if unicodedata.category(c) != "Mn"
    )


def detect_course(q: str) -> Optional[str]:
    n = normalize(q)
    for key, aliases in COURSE_ALIASES.items():
        for a in aliases:
            if a in n:
                return key
    return None


def list_files_in(folder: Path):
    items = []
    if folder.exists():
        for p in folder.iterdir():
            if p.is_file():
                items.append({
                    "name": p.name,
                    "url": f"/files/{folder.name}/{p.name}",
                    "lower": normalize(p.name),
                })
    return items


def get_next_test_for_course(course_key: str) -> Optional[dict]:
    tests = COURSE_TESTS.get(course_key, [])
    if not tests:
        return None
    today = date.today()
    upcoming = []
    for t in tests:
        d_str = t.get("date")
        if not d_str:
            continue
        try:
            d_obj = date.fromisoformat(d_str)
        except ValueError:
            continue
        if d_obj >= today:
            upcoming.append((d_obj, t))
    if not upcoming:
        return None
    upcoming.sort(key=lambda x: x[0])
    return upcoming[0][1]


def detect_intent(q_norm: str) -> str:
    """
    Devuelve:
    - 'date'       → pregunta por fechas
    - 'topics'     → pregunta por temario
    - 'weight'     → pregunta por ponderación
    - 'general'    → cualquier otra cosa
    """
    if "temario" in q_norm or "contenido" in q_norm:
        return "topics"
    if "ponderacion" in q_norm or "ponderación" in q_norm or "peso" in q_norm or "porcentaje" in q_norm:
        return "weight"
    if "fecha" in q_norm or "cuando" in q_norm or "cuándo" in q_norm:
        return "date"
    return "general"


def find_test_for_query(course_key: str, q_norm: str) -> Optional[dict]:
    """
    Intenta encontrar una evaluación específica a partir del texto.
    Soporta cosas como:
    - 'prueba 2'
    - 'solemne 3'
    - 'control 1'
    - 'hito 2'
    """
    tests = COURSE_TESTS.get(course_key, [])
    if not tests:
        return None

    # mapeo rápido: 'prueba' -> 'solemne'
    q_match = q_norm.replace("prueba", "solemne")

    for t in tests:
        name_norm = normalize(t["name"])
        # coincidencia directa del nombre
        if name_norm in q_match or q_match in name_norm:
            return t

    # heurística: buscar por tipo + número
    keywords = ["solemne", "control", "hito", "examen"]
    for kw in keywords:
        if kw in q_match:
            # buscar un número asociado (1,2,3)
            num = None
            for n in ["1", "2", "3"]:
                if f"{kw} {n}" in q_match or f"{kw}{n}" in q_match:
                    num = n
                    break
            for t in tests:
                name_norm = normalize(t["name"])
                if kw in name_norm:
                    if num is None:
                        return t
                    if num in name_norm:
                        return t

    # si no encontró nada, None
    return None


# -------------------- endpoint --------------------
@router.post("/chat", response_model=ChatReply)
def chat(req: ChatRequest, db: Session = Depends(get_db)):
    q_raw = req.messages[-1].content.strip()
    q_norm = normalize(q_raw)

    course_key = detect_course(q_raw)

    # ================= LÓGICA PRINCIPAL (igual que antes) =================
    if course_key:
        folder_name = COURSE_FOLDERS[course_key]
        folder = STORAGE_DIR / folder_name
        files = list_files_in(folder)

        # filtrado simple de archivos (igual que antes)
        other_terms = q_norm
        for alias in COURSE_ALIASES[course_key]:
            other_terms = other_terms.replace(alias, " ")
        other_terms = " ".join(t for t in other_terms.split() if t)

        if other_terms:
            terms = other_terms.split()
            hits = [
                {"id": i + 1, "name": f["name"], "url": f["url"]}
                for i, f in enumerate(files)
                if all(t in f["lower"] for t in terms)
            ]
        else:
            hits = [{"id": i + 1, "name": f["name"], "url": f["url"]} for i, f in enumerate(files)]

        tests = COURSE_TESTS.get(course_key, [])
        next_test = get_next_test_for_course(course_key)

        intent = detect_intent(q_norm)
        specific_test = find_test_for_query(course_key, q_norm)

        reply_lines: list[str] = []

        # ================= LÓGICA POR INTENCIÓN =================
        if intent == "date":
            is_next = "proxima" in q_norm or "siguiente" in q_norm

            if is_next and next_test:
                reply_lines.append(f"Próxima evaluación de {folder_name}:")
                reply_lines.append(f"- {next_test['name']} el {next_test['date']}")
                if next_test.get("time"):
                    reply_lines.append(f"- Hora: {next_test['time']}")
            elif specific_test:
                reply_lines.append(f"Fecha de {specific_test['name']} en {folder_name}:")
                reply_lines.append(f"- {specific_test['date']}")
                if specific_test.get("time"):
                    reply_lines.append(f"- Hora: {specific_test['time']}")
            elif tests:
                reply_lines.append(f"Fechas de evaluaciones 2025 de {folder_name}:")
                for t in tests:
                    reply_lines.append(f"- {t['name']}: {t['date']}")
            else:
                reply_lines.append(f"No tengo registradas fechas de evaluaciones para {folder_name}.")

        elif intent == "topics":
            target = specific_test or next_test
            if target and target.get("topics"):
                reply_lines.append(f"Temario de {target['name']} ({folder_name}):")
                for topic in target["topics"]:
                    reply_lines.append(f"- {topic}")
            else:
                reply_lines.append(
                    f"No tengo registrado el temario para esa evaluación de {folder_name}."
                )

        elif intent == "weight":
            ask_all = "todas" in q_norm or "todas las evaluaciones" in q_norm or "global" in q_norm

            if ask_all and tests:
                reply_lines.append(f"Ponderación de todas las evaluaciones de {folder_name}:")
                for t in tests:
                    w = t.get("weight")
                    if w is not None:
                        reply_lines.append(f"- {t['name']}: {int(w * 100)}%")
                    else:
                        reply_lines.append(f"- {t['name']}: sin ponderación fija (recuperativa/examen especial)")
            elif specific_test and specific_test.get("weight") is not None:
                reply_lines.append(f"Ponderación de {specific_test['name']} ({folder_name}):")
                reply_lines.append(f"- {int(specific_test['weight'] * 100)}% de la nota final.")
            elif tests:
                reply_lines.append(f"Ponderación de evaluaciones principales de {folder_name}:")
                for t in tests:
                    w = t.get("weight")
                    if w is not None:
                        reply_lines.append(f"- {t['name']}: {int(w * 100)}%")
            else:
                reply_lines.append(f"No tengo configuradas ponderaciones para {folder_name}.")

        else:  # intent == "general"
            info = COURSE_INFO.get(
                course_key,
                "No hay información disponible para este ramo.",
            )
            reply_lines.append(info)
            reply_lines.append("")
            if tests:
                reply_lines.append(f"Calendario de evaluaciones 2025 de {folder_name}:")
                for t in tests:
                    line = f"- {t['date']}: {t['name']}"
                    if t.get("weight") is not None:
                        line += f" ({int(t['weight'] * 100)}%)"
                    reply_lines.append(line)
            else:
                reply_lines.append("No tengo registrado el calendario de evaluaciones para este ramo.")

        reply_text = "\n".join(reply_lines)

        # 👉 GUARDAR EN BD
        chat_service.create_chat_message(
            db=db,
            question=q_raw,
            answer=reply_text,
            user_id=None,   # si luego quieres usar el id del usuario, aquí lo cambias
            role="user",
        )

        return ChatReply(
            reply=reply_text,
            hits=hits[:10],
            next_test=next_test,
            all_tests=tests,
        )

    # ===== Si no hay ramo detectado: búsqueda global de archivos =====
    all_hits = []
    for key, folder_name in COURSE_FOLDERS.items():
        folder = STORAGE_DIR / folder_name
        files = list_files_in(folder)
        for f in files:
            if q_norm in f["lower"]:
                all_hits.append({"id": len(all_hits) + 1, "name": f["name"], "url": f["url"]})

    if all_hits:
        reply_text = f"Encontré {len(all_hits)} archivo(s) a nivel global relacionados con “{q_raw}”."

        # 👉 GUARDAR EN BD
        chat_service.create_chat_message(
            db=db,
            question=q_raw,
            answer=reply_text,
            user_id=None,
            role="user",
        )

        return ChatReply(
            reply=reply_text,
            hits=all_hits[:10],
            next_test=None,
            all_tests=[],
        )

    reply_text = (
        "No encontré información ni archivos para esa búsqueda. "
        "Puedes intentar con un ramo (por ejemplo: 'ciberseguridad', 'mecanica', 'fisica', 'matematica')."
    )

    # 👉 GUARDAR EN BD (caso sin resultados)
    chat_service.create_chat_message(
        db=db,
        question=q_raw,
        answer=reply_text,
        user_id=None,
        role="user",
    )

    return ChatReply(
        reply=reply_text,
        hits=[],
        next_test=None,
        all_tests=[],
    )
