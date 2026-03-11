from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Bounty_applications(Base):
    __tablename__ = "bounty_applications"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    bounty_id = Column(Integer, nullable=False)
    human_profile_id = Column(Integer, nullable=True)
    cover_message = Column(String, nullable=True)
    proposed_rate = Column(Float, nullable=True)
    estimated_completion = Column(String, nullable=True)
    status = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=True)