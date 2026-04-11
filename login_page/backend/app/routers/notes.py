from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.database import get_db
from app.models import Note
from app.schemas import CreateNoteRequest, UpdateNoteRequest, NoteResponse
from app.dependencies import get_current_user
from app.models import User
import datetime

router = APIRouter(prefix="/api/notes", tags=["Notes"])


@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
async def create_note(
    note_data: CreateNoteRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new note."""
    new_note = Note(
        user_id=current_user.id,
        title=note_data.title,
        content=note_data.content,
        meeting_id=note_data.meeting_id,
        color=note_data.color,
    )
    db.add(new_note)
    await db.flush()
    await db.refresh(new_note)
    await db.commit()

    return NoteResponse.model_validate(new_note)


@router.get("", response_model=list[NoteResponse])
async def get_notes(
    meeting_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all notes for the current user, optionally filtered by meeting_id."""
    query = select(Note).where(Note.user_id == current_user.id)

    if meeting_id:
        query = query.where(Note.meeting_id == meeting_id)

    # Order by pinned first, then by created_at descending
    query = query.order_by(Note.is_pinned.desc(), Note.created_at.desc()).offset(skip).limit(limit)

    result = await db.execute(query)
    notes = result.scalars().all()

    return [NoteResponse.model_validate(note) for note in notes]


@router.get("/{note_id}", response_model=NoteResponse)
async def get_note(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific note."""
    result = await db.execute(select(Note).where(and_(Note.id == note_id, Note.user_id == current_user.id)))
    note = result.scalar_one_or_none()

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    return NoteResponse.model_validate(note)


@router.put("/{note_id}", response_model=NoteResponse)
async def update_note(
    note_id: int,
    note_data: UpdateNoteRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a note."""
    result = await db.execute(select(Note).where(and_(Note.id == note_id, Note.user_id == current_user.id)))
    note = result.scalar_one_or_none()

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    # Update fields if provided
    if note_data.title is not None:
        note.title = note_data.title
    if note_data.content is not None:
        note.content = note_data.content
    if note_data.color is not None:
        note.color = note_data.color
    if note_data.is_pinned is not None:
        note.is_pinned = 1 if note_data.is_pinned else 0

    note.updated_at = datetime.datetime.utcnow()
    await db.commit()
    await db.refresh(note)

    return NoteResponse.model_validate(note)


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a note."""
    result = await db.execute(select(Note).where(and_(Note.id == note_id, Note.user_id == current_user.id)))
    note = result.scalar_one_or_none()

    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    await db.delete(note)
    await db.commit()

    return None
