from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Integer, String


class Conversation_messages(Base):
    __tablename__ = "conversation_messages"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    conversation_id = Column(Integer, nullable=False)
    sender_type = Column(String, nullable=False)
    content = Column(String, nullable=False)
    read = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)