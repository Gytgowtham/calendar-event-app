from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal, engine, Base
import models
import schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Calendar Event API",
    description="RESTful API for Calendar Event CRUD operations",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/", tags=["Root"])
def root():
    return {"message": "Calendar Event API is running", "docs": "/docs"}


@app.get("/events", response_model=List[schemas.EventOut], tags=["Events"])
def get_all_events(db: Session = Depends(get_db)):
    """Retrieve all events sorted by date."""
    return db.query(models.Event).order_by(models.Event.date).all()


@app.get("/events/{event_id}", response_model=schemas.EventOut, tags=["Events"])
def get_event(event_id: int, db: Session = Depends(get_db)):
    """Retrieve a single event by ID."""
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@app.post("/events", response_model=schemas.EventOut, status_code=201, tags=["Events"])
def create_event(payload: schemas.EventCreate, db: Session = Depends(get_db)):
    """Create a new calendar event."""
    event = models.Event(**payload.dict())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@app.put("/events/{event_id}", response_model=schemas.EventOut, tags=["Events"])
def update_event(event_id: int, payload: schemas.EventUpdate, db: Session = Depends(get_db)):
    """Update an existing calendar event."""
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    update_data = payload.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(event, key, value)
    db.commit()
    db.refresh(event)
    return event


@app.delete("/events/{event_id}", tags=["Events"])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    """Delete a calendar event by ID."""
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    return {"message": f"Event {event_id} deleted successfully"}
