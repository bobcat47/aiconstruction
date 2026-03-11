import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.human_reviews import Human_reviews

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Human_reviewsService:
    """Service layer for Human_reviews operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[Human_reviews]:
        """Create a new human_reviews"""
        try:
            if user_id:
                data['user_id'] = user_id
            obj = Human_reviews(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created human_reviews with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating human_reviews: {str(e)}")
            raise

    async def check_ownership(self, obj_id: int, user_id: str) -> bool:
        """Check if user owns this record"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            return obj is not None
        except Exception as e:
            logger.error(f"Error checking ownership for human_reviews {obj_id}: {str(e)}")
            return False

    async def get_by_id(self, obj_id: int, user_id: Optional[str] = None) -> Optional[Human_reviews]:
        """Get human_reviews by ID (user can only see their own records)"""
        try:
            query = select(Human_reviews).where(Human_reviews.id == obj_id)
            if user_id:
                query = query.where(Human_reviews.user_id == user_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching human_reviews {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        user_id: Optional[str] = None,
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of human_reviewss (user can only see their own records)"""
        try:
            query = select(Human_reviews)
            count_query = select(func.count(Human_reviews.id))
            
            if user_id:
                query = query.where(Human_reviews.user_id == user_id)
                count_query = count_query.where(Human_reviews.user_id == user_id)
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Human_reviews, field):
                        query = query.where(getattr(Human_reviews, field) == value)
                        count_query = count_query.where(getattr(Human_reviews, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Human_reviews, field_name):
                        query = query.order_by(getattr(Human_reviews, field_name).desc())
                else:
                    if hasattr(Human_reviews, sort):
                        query = query.order_by(getattr(Human_reviews, sort))
            else:
                query = query.order_by(Human_reviews.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching human_reviews list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[Human_reviews]:
        """Update human_reviews (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"Human_reviews {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key) and key != 'user_id':
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated human_reviews {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating human_reviews {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int, user_id: Optional[str] = None) -> bool:
        """Delete human_reviews (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"Human_reviews {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted human_reviews {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting human_reviews {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Human_reviews]:
        """Get human_reviews by any field"""
        try:
            if not hasattr(Human_reviews, field_name):
                raise ValueError(f"Field {field_name} does not exist on Human_reviews")
            result = await self.db.execute(
                select(Human_reviews).where(getattr(Human_reviews, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching human_reviews by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Human_reviews]:
        """Get list of human_reviewss filtered by field"""
        try:
            if not hasattr(Human_reviews, field_name):
                raise ValueError(f"Field {field_name} does not exist on Human_reviews")
            result = await self.db.execute(
                select(Human_reviews)
                .where(getattr(Human_reviews, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Human_reviews.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching human_reviewss by {field_name}: {str(e)}")
            raise