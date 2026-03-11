import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.messages import Messages

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class MessagesService:
    """Service layer for Messages operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[Messages]:
        """Create a new messages"""
        try:
            obj = Messages(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created messages with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating messages: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[Messages]:
        """Get messages by ID"""
        try:
            query = select(Messages).where(Messages.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching messages {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of messagess"""
        try:
            query = select(Messages)
            count_query = select(func.count(Messages.id))
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Messages, field):
                        query = query.where(getattr(Messages, field) == value)
                        count_query = count_query.where(getattr(Messages, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Messages, field_name):
                        query = query.order_by(getattr(Messages, field_name).desc())
                else:
                    if hasattr(Messages, sort):
                        query = query.order_by(getattr(Messages, sort))
            else:
                query = query.order_by(Messages.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching messages list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[Messages]:
        """Update messages"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Messages {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated messages {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating messages {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete messages"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Messages {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted messages {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting messages {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Messages]:
        """Get messages by any field"""
        try:
            if not hasattr(Messages, field_name):
                raise ValueError(f"Field {field_name} does not exist on Messages")
            result = await self.db.execute(
                select(Messages).where(getattr(Messages, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching messages by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Messages]:
        """Get list of messagess filtered by field"""
        try:
            if not hasattr(Messages, field_name):
                raise ValueError(f"Field {field_name} does not exist on Messages")
            result = await self.db.execute(
                select(Messages)
                .where(getattr(Messages, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Messages.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching messagess by {field_name}: {str(e)}")
            raise