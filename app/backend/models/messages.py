from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Messages(Base):
    __tablename__ = "messages"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    project_id = Column(Integer, nullable=False)
    sender_id = Column(String, nullable=False)
    sender_type = Column(String, nullable=False)
    receiver_id = Column(String, nullable=False)
    receiver_type = Column(String, nullable=False)
    message = Column(String, nullable=False)
    is_read = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)