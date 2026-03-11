from core.database import Base
from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String


class Subscription_plans(Base):
    __tablename__ = "subscription_plans"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    name = Column(String, nullable=False)
    price_usd = Column(Float, nullable=False)
    price_xmr = Column(Float, nullable=True)
    max_projects = Column(Integer, nullable=True)
    max_applications = Column(Integer, nullable=True)
    priority_listing = Column(Boolean, nullable=True)
    advanced_analytics = Column(Boolean, nullable=True)
    api_access = Column(Boolean, nullable=True)
    support_level = Column(String, nullable=True)
    features = Column(String, nullable=True)
    is_active = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)