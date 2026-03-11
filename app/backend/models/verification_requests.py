from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Verification_requests(Base):
    __tablename__ = "verification_requests"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    user_type = Column(String, nullable=False)
    status = Column(String, nullable=False)
    verification_fee = Column(Float, nullable=True)
    payment_method = Column(String, nullable=True)
    transaction_hash = Column(String, nullable=True)
    documents = Column(String, nullable=True)
    reason = Column(String, nullable=True)
    admin_notes = Column(String, nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)