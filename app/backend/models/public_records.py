from core.database import Base
from sqlalchemy import Column, Date, DateTime, Float, Integer, String


class Public_records(Base):
    __tablename__ = "public_records"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    parcel_id = Column(String, nullable=False)
    county = Column(String, nullable=False)
    state = Column(String, nullable=False)
    owner_name = Column(String, nullable=True)
    assessed_value = Column(Float, nullable=True)
    acreage = Column(Float, nullable=True)
    zoning = Column(String, nullable=True)
    tax_status = Column(String, nullable=True)
    last_sale_date = Column(Date, nullable=True)
    last_sale_price = Column(Float, nullable=True)
    foreclosure_status = Column(String, nullable=True)
    data_source = Column(String, nullable=False)
    last_updated = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)