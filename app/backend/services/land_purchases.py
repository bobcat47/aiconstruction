import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.land_purchases import Land_purchases

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Land_purchasesService:
    """Service layer for Land_purchases operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[Land_purchases]:
        """Create a new land_purchases"""
        try:
            if user_id:
                data['user_id'] = user_id
            obj = Land_purchases(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created land_purchases with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating land_purchases: {str(e)}")
            raise

    async def check_ownership(self, obj_id: int, user_id: str) -> bool:
        """Check if user owns this record"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            return obj is not None
        except Exception as e:
            logger.error(f"Error checking ownership for land_purchases {obj_id}: {str(e)}")
            return False

    async def get_by_id(self, obj_id: int, user_id: Optional[str] = None) -> Optional[Land_purchases]:
        """Get land_purchases by ID (user can only see their own records)"""
        try:
            query = select(Land_purchases).where(Land_purchases.id == obj_id)
            if user_id:
                query = query.where(Land_purchases.user_id == user_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching land_purchases {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        user_id: Optional[str] = None,
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of land_purchasess (user can only see their own records)"""
        try:
            query = select(Land_purchases)
            count_query = select(func.count(Land_purchases.id))
            
            if user_id:
                query = query.where(Land_purchases.user_id == user_id)
                count_query = count_query.where(Land_purchases.user_id == user_id)
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Land_purchases, field):
                        query = query.where(getattr(Land_purchases, field) == value)
                        count_query = count_query.where(getattr(Land_purchases, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Land_purchases, field_name):
                        query = query.order_by(getattr(Land_purchases, field_name).desc())
                else:
                    if hasattr(Land_purchases, sort):
                        query = query.order_by(getattr(Land_purchases, sort))
            else:
                query = query.order_by(Land_purchases.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching land_purchases list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[Land_purchases]:
        """Update land_purchases (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"Land_purchases {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key) and key != 'user_id':
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated land_purchases {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating land_purchases {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int, user_id: Optional[str] = None) -> bool:
        """Delete land_purchases (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"Land_purchases {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted land_purchases {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting land_purchases {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Land_purchases]:
        """Get land_purchases by any field"""
        try:
            if not hasattr(Land_purchases, field_name):
                raise ValueError(f"Field {field_name} does not exist on Land_purchases")
            result = await self.db.execute(
                select(Land_purchases).where(getattr(Land_purchases, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching land_purchases by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Land_purchases]:
        """Get list of land_purchasess filtered by field"""
        try:
            if not hasattr(Land_purchases, field_name):
                raise ValueError(f"Field {field_name} does not exist on Land_purchases")
            result = await self.db.execute(
                select(Land_purchases)
                .where(getattr(Land_purchases, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Land_purchases.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching land_purchasess by {field_name}: {str(e)}")
            raise