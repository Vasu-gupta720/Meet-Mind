import json
import os
from typing import Iterable

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Meeting, Note, User
from app.schemas import ChatAnswerResponse, ChatQuestionRequest

router = APIRouter(prefix="/api/chat", tags=["Chat"])

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_API_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
)


def format_meeting_context(meetings: Iterable[Meeting], notes: Iterable[Note]) -> tuple[str, list[str]]:
    context_lines: list[str] = []
    sources: list[str] = []

    meeting_list = list(meetings)
    note_list = list(notes)

    context_lines.append("Meetings:")
    if meeting_list:
        for meeting in meeting_list:
            started_at = meeting.started_at.isoformat() if meeting.started_at else "unknown"
            ended_at = meeting.ended_at.isoformat() if meeting.ended_at else "ongoing"
            context_lines.append(
                f"- [{meeting.id}] {meeting.title} | room={meeting.room_id} | status={meeting.status} | started={started_at} | ended={ended_at} | duration={meeting.duration_seconds}s"
            )
            sources.append(f"meeting:{meeting.id}")
    else:
        context_lines.append("- No meetings found.")

    context_lines.append("")
    context_lines.append("Notes:")
    if note_list:
        for note in note_list:
            meeting_ref = note.meeting_id or "standalone"
            context_lines.append(
                f"- [note:{note.id}] title={note.title} | meeting={meeting_ref} | color={note.color} | pinned={bool(note.is_pinned)} | content={note.content}"
            )
            sources.append(f"note:{note.id}")
    else:
        context_lines.append("- No notes found.")

    return "\n".join(context_lines), sources


async def call_gemini(question: str, context_text: str) -> str:
    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured",
        )

    prompt = (
        "You are MeetMind's meeting assistant. Answer the user's question using only the provided meeting and note context. "
        "If the context does not contain the answer, say that clearly and suggest what data is missing. "
        "Keep the response concise, helpful, and specific.\n\n"
        f"Context:\n{context_text}\n\n"
        f"User question: {question}\n\n"
        "Answer in plain language."
    )

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}],
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 500,
        },
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            GEMINI_API_URL,
            params={"key": GEMINI_API_KEY},
            json=payload,
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini request failed: {response.text}",
        )

    data = response.json()
    candidates = data.get("candidates") or []
    if not candidates:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini returned no answer",
        )

    content = candidates[0].get("content") or {}
    parts = content.get("parts") or []
    answer_text = " ".join((part.get("text") or "").strip() for part in parts if part.get("text"))
    return answer_text.strip()


@router.post("/ask", response_model=ChatAnswerResponse)
async def ask_chatbot(
    payload: ChatQuestionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Question cannot be empty")

    if payload.meeting_id:
        meeting_result = await db.execute(
            select(Meeting).where(Meeting.id == payload.meeting_id, Meeting.user_id == current_user.id)
        )
        meeting = meeting_result.scalar_one_or_none()
        if meeting is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

        notes_result = await db.execute(
            select(Note).where(Note.user_id == current_user.id, Note.meeting_id == payload.meeting_id)
        )
        meetings = [meeting]
        notes = notes_result.scalars().all()
    else:
        meeting_result = await db.execute(
            select(Meeting)
            .where(Meeting.user_id == current_user.id)
            .order_by(Meeting.started_at.desc())
            .limit(12)
        )
        notes_result = await db.execute(
            select(Note)
            .where(Note.user_id == current_user.id)
            .order_by(Note.updated_at.desc())
            .limit(12)
        )
        meetings = meeting_result.scalars().all()
        notes = notes_result.scalars().all()

    context_text, sources = format_meeting_context(meetings, notes)
    answer = await call_gemini(question, context_text)

    return ChatAnswerResponse(
        answer=answer,
        sources=sources,
        meeting_id=payload.meeting_id,
    )
