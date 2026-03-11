from core.database import Base
from sqlalchemy import Column, Date, DateTime, Float, Integer, String


class Brokers(Base):
    __tablename__ = "brokers"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    license_number = Column(String, nullable=False)
    license_state = Column(String, nullable=False)
    license_expiry = Column(Date, nullable=True)
    verification_status = Column(String, nullable=False)
    background_check_status = Column(String, nullable=True)
    performance_bond_amount = Column(Float, nullable=True)
    rating = Column(Float, nullable=True)
    total_transactions = Column(Integer, nullable=True)
    company_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)