import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.project_milestones import Project_milestones

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Project_milestonesService:
    """Service layer for Project_milestones operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[Project_milestones]:
        """Create a new project_milestones"""
        try:
            obj = Project_milestones(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created project_milestones with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating project_milestones: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[Project_milestones]:
        """Get project_milestones by ID"""
        try:
            query = select(Project_milestones).where(Project_milestones.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching project_milestones {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of project_milestoness"""
        try:
            query = select(Project_milestones)
            count_query = select(func.count(Project_milestones.id))
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Project_milestones, field):
                        query = query.where(getattr(Project_milestones, field) == value)
                        count_query = count_query.where(getattr(Project_milestones, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Project_milestones, field_name):
                        query = query.order_by(getattr(Project_milestones, field_name).desc())
                else:
                    if hasattr(Project_milestones, sort):
                        query = query.order_by(getattr(Project_milestones, sort))
            else:
                query = query.order_by(Project_milestones.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching project_milestones list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[Project_milestones]:
        """Update project_milestones"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Project_milestones {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated project_milestones {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating project_milestones {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete project_milestones"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Project_milestones {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted project_milestones {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting project_milestones {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Project_milestones]:
        """Get project_milestones by any field"""
        try:
            if not hasattr(Project_milestones, field_name):
                raise ValueError(f"Field {field_name} does not exist on Project_milestones")
            result = await self.db.execute(
                select(Project_milestones).where(getattr(Project_milestones, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching project_milestones by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Project_milestones]:
        """Get list of project_milestoness filtered by field"""
        try:
            if not hasattr(Project_milestones, field_name):
                raise ValueError(f"Field {field_name} does not exist on Project_milestones")
            result = await self.db.execute(
                select(Project_milestones)
                .where(getattr(Project_milestones, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Project_milestones.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching project_milestoness by {field_name}: {str(e)}")
            raise