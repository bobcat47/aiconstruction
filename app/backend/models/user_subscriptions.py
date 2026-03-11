from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String


class User_subscriptions(Base):
    __tablename__ = "user_subscriptions"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    plan_id = Column(Integer, nullable=False)
    status = Column(String, nullable=False)
    payment_method = Column(String, nullable=True)
    transaction_hash = Column(String, nullable=True)
    amount_paid = Column(Float, nullable=True)
    currency = Column(String, nullable=True)
    started_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    auto_renew = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)