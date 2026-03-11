from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String


class Conversations(Base):
    __tablename__ = "conversations"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    human_profile_id = Column(Integer, nullable=False)
    subject = Column(String, nullable=False)
    agent_type = Column(String, nullable=True)
    status = Column(String, nullable=False)
    last_message_at = Column(DateTime(timezone=True), nullable=True)
    message_count = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)