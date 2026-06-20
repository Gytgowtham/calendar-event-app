from pydantic import BaseModel, Field
from typing import Optional
import datetime

class EventCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    date: datetime.date

class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    date: Optional[datetime.date] = None

class EventOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    date: datetime.date

    model_config = {"from_attributes": True}
