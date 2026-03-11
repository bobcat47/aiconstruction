import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.listing_authorizations import Listing_authorizations

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class Listing_authorizationsService:
    """Service layer for Listing_authorizations operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any]) -> Optional[Listing_authorizations]:
        """Create a new listing_authorizations"""
        try:
            obj = Listing_authorizations(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created listing_authorizations with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating listing_authorizations: {str(e)}")
            raise

    async def get_by_id(self, obj_id: int) -> Optional[Listing_authorizations]:
        """Get listing_authorizations by ID"""
        try:
            query = select(Listing_authorizations).where(Listing_authorizations.id == obj_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching listing_authorizations {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of listing_authorizationss"""
        try:
            query = select(Listing_authorizations)
            count_query = select(func.count(Listing_authorizations.id))
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(Listing_authorizations, field):
                        query = query.where(getattr(Listing_authorizations, field) == value)
                        count_query = count_query.where(getattr(Listing_authorizations, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(Listing_authorizations, field_name):
                        query = query.order_by(getattr(Listing_authorizations, field_name).desc())
                else:
                    if hasattr(Listing_authorizations, sort):
                        query = query.order_by(getattr(Listing_authorizations, sort))
            else:
                query = query.order_by(Listing_authorizations.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching listing_authorizations list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any]) -> Optional[Listing_authorizations]:
        """Update listing_authorizations"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Listing_authorizations {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key):
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated listing_authorizations {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating listing_authorizations {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int) -> bool:
        """Delete listing_authorizations"""
        try:
            obj = await self.get_by_id(obj_id)
            if not obj:
                logger.warning(f"Listing_authorizations {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted listing_authorizations {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting listing_authorizations {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[Listing_authorizations]:
        """Get listing_authorizations by any field"""
        try:
            if not hasattr(Listing_authorizations, field_name):
                raise ValueError(f"Field {field_name} does not exist on Listing_authorizations")
            result = await self.db.execute(
                select(Listing_authorizations).where(getattr(Listing_authorizations, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching listing_authorizations by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[Listing_authorizations]:
        """Get list of listing_authorizationss filtered by field"""
        try:
            if not hasattr(Listing_authorizations, field_name):
                raise ValueError(f"Field {field_name} does not exist on Listing_authorizations")
            result = await self.db.execute(
                select(Listing_authorizations)
                .where(getattr(Listing_authorizations, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(Listing_authorizations.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching listing_authorizationss by {field_name}: {str(e)}")
            raise