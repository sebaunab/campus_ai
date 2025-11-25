from pathlib import Path
from typing import Iterable
from pypdf import PdfReader
from docx import Document
import sqlite3, os, time

from app.db.sqlite import get_conn

ALLOWED = {".pdf", ".docx", ".txt"}

def extract_text(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".pdf":
        try:
            reader = PdfReader(str(path))
            return "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception:
            return ""
    if ext == ".docx":
        try:
            doc = Document(str(path))
            return "\n".join(p.text for p in doc.paragraphs)
        except Exception:
            return ""
    if ext == ".txt":
        try:
            return path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            return ""
    return ""

def iter_files(root: Path) -> Iterable[Path]:
    for p in root.rglob("*"):
        if p.is_file() and p.suffix.lower() in ALLOWED:
            yield p

def index_folder(root: Path, public_base_url: str = "/files") -> dict:
    root = root.resolve()
    conn = get_conn()
    cur = conn.cursor()
    added = 0
    updated = 0

    for path in iter_files(root):
        stat = path.stat()
        rel = path.relative_to(root)   # url relativa
        url = f"{public_base_url}/{rel.as_posix()}"
        name = path.stem
        ext = path.suffix.lower()
        size = stat.st_size
        mtime = stat.st_mtime

        # ¿Existe ya?
        cur.execute("SELECT id, mtime FROM files WHERE path=?", (str(path),))
        row = cur.fetchone()

        if row and abs(row["mtime"] - mtime) < 1:
            continue  # ya indexado y sin cambios

        content = extract_text(path)

        if row:
            fid = row["id"]
            cur.execute("""UPDATE files SET name=?, ext=?, size=?, mtime=?, url=? WHERE id=?""",
                        (name, ext, size, mtime, url, fid))
            cur.execute("""INSERT INTO files_idx (rowid, name, content) VALUES (?, ?, ?)""",
                        (fid, name, content))
            updated += 1
        else:
            cur.execute("""INSERT INTO files (path, name, ext, size, mtime, url)
                           VALUES (?, ?, ?, ?, ?, ?)""",
                        (str(path), name, ext, size, mtime, url))
            fid = cur.lastrowid
            cur.execute("""INSERT INTO files_idx (rowid, name, content) VALUES (?, ?, ?)""",
                        (fid, name, content))
            added += 1

    conn.commit()
    conn.close()
    return {"added": added, "updated": updated}
