from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Projects(Base):
    __tablename__ = "projects"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    location = Column(String, nullable=False)
    budget = Column(Float, nullable=False)
    timeline = Column(String, nullable=True)
    status = Column(String, nullable=False)
    required_workers = Column(Integer, nullable=True)
    skills_required = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)