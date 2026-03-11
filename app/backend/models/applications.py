from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Applications(Base):
    __tablename__ = "applications"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    project_id = Column(Integer, nullable=False)
    worker_id = Column(Integer, nullable=False)
    status = Column(String, nullable=False)
    cover_letter = Column(String, nullable=True)
    proposed_rate = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)