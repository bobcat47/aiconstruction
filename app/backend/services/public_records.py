import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.public_records import Public_records

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Public_recordsService:
    """Service layer for Public_records operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[Public_records]:
        """Create a new public_records"""
        try:
            obj = Public_records(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created public_records with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating public_records: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[Public_records]:
        """Get public_records by ID"""
        try:
            query = select(Public_records).where(Public_records.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching public_records {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of public_recordss"""
        try:
            query = select(Public_records)
            count_query = select(func.count(Public_records.id))
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Public_records, field):
                        query = query.where(getattr(Public_records, field) == value)
                        count_query = count_query.where(getattr(Public_records, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Public_records, field_name):
                        query = query.order_by(getattr(Public_records, field_name).desc())
                else:
                    if hasattr(Public_records, sort):
                        query = query.order_by(getattr(Public_records, sort))
            else:
                query = query.order_by(Public_records.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching public_records list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[Public_records]:
        """Update public_records"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Public_records {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated public_records {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating public_records {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete public_records"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Public_records {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted public_records {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting public_records {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Public_records]:
        """Get public_records by any field"""
        try:
            if not hasattr(Public_records, field_name):
                raise ValueError(f"Field {field_name} does not exist on Public_records")
            result = await self.db.execute(
                select(Public_records).where(getattr(Public_records, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching public_records by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Public_records]:
        """Get list of public_recordss filtered by field"""
        try:
            if not hasattr(Public_records, field_name):
                raise ValueError(f"Field {field_name} does not exist on Public_records")
            result = await self.db.execute(
                select(Public_records)
                .where(getattr(Public_records, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Public_records.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching public_recordss by {field_name}: {str(e)}")
            raise