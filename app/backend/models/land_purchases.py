from core.database import Base
from sqlalchemy import Column, DateTime, Float, Integer, String


class Land_purchases(Base):
    __tablename__ = "land_purchases"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    land_parcel_id = Column(Integer, nullable=False)
    purchase_price = Column(Float, nullable=False)
    currency = Column(String, nullable=False)
    payment_method = Column(String, nullable=False)
    transaction_id = Column(String, nullable=True)
    status = Column(String, nullable=False)
    purchase_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)