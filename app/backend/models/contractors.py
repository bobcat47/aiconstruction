from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String


class Contractors(Base):
    __tablename__ = "contractors"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    company_name = Column(String, nullable=False)
    license_number = Column(String, nullable=False)
    license_state = Column(String, nullable=True)
    specialties = Column(String, nullable=True)
    insurance_verified = Column(Boolean, nullable=True)
    bonded = Column(Boolean, nullable=True)
    rating = Column(Float, nullable=True)
    completed_projects = Column(Integer, nullable=True)
    phone = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)