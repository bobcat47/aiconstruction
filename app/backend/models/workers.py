from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Workers(Base):
    __tablename__ = "workers"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    name = Column(String, nullable=False)
    specialty = Column(String, nullable=False)
    experience = Column(String, nullable=True)
    hourly_rate = Column(Float, nullable=False)
    rating = Column(Float, nullable=True)
    location = Column(String, nullable=True)
    availability = Column(String, nullable=False)
    skills = Column(String, nullable=True)
    completed_projects = Column(Integer, nullable=True)
    image_url = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)