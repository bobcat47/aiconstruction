from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String


class Human_profiles(Base):
    __tablename__ = "human_profiles"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    display_name = Column(String, nullable=False)
    location = Column(String, nullable=True)
    skills = Column(String, nullable=False)
    hourly_rate = Column(Float, nullable=False)
    bio = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    availability_status = Column(String, nullable=True)
    wallet_type = Column(String, nullable=True)
    wallet_address = Column(String, nullable=True)
    rating = Column(Float, nullable=True)
    total_reviews = Column(Integer, nullable=True)
    total_tasks_completed = Column(Integer, nullable=True)
    verified = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)