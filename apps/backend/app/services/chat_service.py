from sqlalchemy.orm import Session
from app.models.chat import ChatMessage

def search_manual_answers(db: Session, question: str):
    faqs = db.query(FAQ).all()
    question_lower = question.lower()

    for f in faqs:
        if f.question.lower() in question_lower:
            return f.answer

    return None

def create_chat_message(
    db: Session,
    question: str,
    answer: str | None,
    user_id: int | None = None,
    role: str = "user",
):
    msg = ChatMessage(
        question=question,
        answer=answer,
        user_id=user_id,
        role=role,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg
