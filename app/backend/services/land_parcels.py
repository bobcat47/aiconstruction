import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.land_parcels import Land_parcels

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Land_parcelsService:
    """Service layer for Land_parcels operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[Land_parcels]:
        """Create a new land_parcels"""
        try:
            obj = Land_parcels(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created land_parcels with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating land_parcels: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[Land_parcels]:
        """Get land_parcels by ID"""
        try:
            query = select(Land_parcels).where(Land_parcels.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching land_parcels {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of land_parcelss"""
        try:
            query = select(Land_parcels)
            count_query = select(func.count(Land_parcels.id))
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Land_parcels, field):
                        query = query.where(getattr(Land_parcels, field) == value)
                        count_query = count_query.where(getattr(Land_parcels, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Land_parcels, field_name):
                        query = query.order_by(getattr(Land_parcels, field_name).desc())
                else:
                    if hasattr(Land_parcels, sort):
                        query = query.order_by(getattr(Land_parcels, sort))
            else:
                query = query.order_by(Land_parcels.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching land_parcels list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[Land_parcels]:
        """Update land_parcels"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Land_parcels {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated land_parcels {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating land_parcels {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete land_parcels"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Land_parcels {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted land_parcels {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting land_parcels {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Land_parcels]:
        """Get land_parcels by any field"""
        try:
            if not hasattr(Land_parcels, field_name):
                raise ValueError(f"Field {field_name} does not exist on Land_parcels")
            result = await self.db.execute(
                select(Land_parcels).where(getattr(Land_parcels, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching land_parcels by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Land_parcels]:
        """Get list of land_parcelss filtered by field"""
        try:
            if not hasattr(Land_parcels, field_name):
                raise ValueError(f"Field {field_name} does not exist on Land_parcels")
            result = await self.db.execute(
                select(Land_parcels)
                .where(getattr(Land_parcels, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Land_parcels.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching land_parcelss by {field_name}: {str(e)}")
            raise