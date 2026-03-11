from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Bounties(Base):
    __tablename__ = "bounties"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    required_skills = Column(String, nullable=True)
    estimated_hours = Column(Float, nullable=True)
    price_type = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    location = Column(String, nullable=True)
    status = Column(String, nullable=False)
    agent_type = Column(String, nullable=True)
    application_count = Column(Integer, nullable=True)
    assigned_human_id = Column(Integer, nullable=True)
    deadline = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)