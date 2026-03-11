from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String


class Human_reviews(Base):
    __tablename__ = "human_reviews"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    human_profile_id = Column(Integer, nullable=False)
    bounty_id = Column(Integer, nullable=True)
    rating = Column(Integer, nullable=False)
    comment = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)