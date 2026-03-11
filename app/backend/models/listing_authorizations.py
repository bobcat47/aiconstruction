from core.database import Base
from sqlalchemy import Column, Date, DateTime, Float, Integer, String


class Listing_authorizations(Base):
    __tablename__ = "listing_authorizations"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    land_parcel_id = Column(Integer, nullable=False)
    broker_id = Column(Integer, nullable=False)
    authorization_type = Column(String, nullable=False)
    authorization_document_url = Column(String, nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    commission_rate = Column(Float, nullable=True)
    status = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=True)