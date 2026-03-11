from core.database import Base
from sqlalchemy import Column, Date, DateTime, Float, Integer, String


class Permits(Base):
    __tablename__ = "permits"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    project_id = Column(Integer, nullable=False)
    permit_type = Column(String, nullable=False)
    permit_number = Column(String, nullable=True)
    jurisdiction = Column(String, nullable=True)
    application_date = Column(Date, nullable=True)
    approval_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    status = Column(String, nullable=False)
    cost = Column(Float, nullable=True)
    notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)