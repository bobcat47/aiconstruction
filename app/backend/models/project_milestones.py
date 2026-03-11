from core.database import Base
from sqlalchemy import Column, Date, DateTime, Integer, String


class Project_milestones(Base):
    __tablename__ = "project_milestones"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    project_id = Column(Integer, nullable=False)
    milestone_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    planned_start_date = Column(Date, nullable=True)
    planned_end_date = Column(Date, nullable=True)
    actual_start_date = Column(Date, nullable=True)
    actual_end_date = Column(Date, nullable=True)
    status = Column(String, nullable=False)
    completion_percentage = Column(Integer, nullable=True)
    assigned_contractor_id = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)