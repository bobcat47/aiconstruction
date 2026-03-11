import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.human_reviews import Human_reviewsService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/human_reviews", tags=["human_reviews"])


# ---------- Pydantic Schemas ----------
class Human_reviewsData(BaseModel):
    """Entity data schema (for create/update)"""
    human_profile_id: int
    bounty_id: int = None
    rating: int
    comment: str = None
    created_at: Optional[datetime] = None


class Human_reviewsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    human_profile_id: Optional[int] = None
    bounty_id: Optional[int] = None
    rating: Optional[int] = None
    comment: Optional[str] = None
    created_at: Optional[datetime] = None


class Human_reviewsResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    human_profile_id: int
    bounty_id: Optional[int] = None
    rating: int
    comment: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Human_reviewsListResponse(BaseModel):
    """List response schema"""
    items: List[Human_reviewsResponse]
    total: int
    skip: int
    limit: int


class Human_reviewsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Human_reviewsData]


class Human_reviewsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Human_reviewsUpdateData


class Human_reviewsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Human_reviewsBatchUpdateItem]


class Human_reviewsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Human_reviewsListResponse)
async def query_human_reviewss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query human_reviewss with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying human_reviewss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Human_reviewsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")
        
        result = await service.get_list(
            skip=skip, 
            limit=limit,
            query_dict=query_dict,
            sort=sort,
            user_id=str(current_user.id),
        )
        logger.debug(f"Found {result['total']} human_reviewss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying human_reviewss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Human_reviewsListResponse)
async def query_human_reviewss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query human_reviewss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying human_reviewss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Human_reviewsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")

        result = await service.get_list(
            skip=skip,
            limit=limit,
            query_dict=query_dict,
            sort=sort
        )
        logger.debug(f"Found {result['total']} human_reviewss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying human_reviewss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Human_reviewsResponse)
async def get_human_reviews(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single human_reviews by ID (user can only see their own records)"""
    logger.debug(f"Fetching human_reviews with id: {id}, fields={fields}")
    
    service = Human_reviewsService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Human_reviews with id {id} not found")
            raise HTTPException(status_code=404, detail="Human_reviews not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching human_reviews {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Human_reviewsResponse, status_code=201)
async def create_human_reviews(
    data: Human_reviewsData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new human_reviews"""
    logger.debug(f"Creating new human_reviews with data: {data}")
    
    service = Human_reviewsService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create human_reviews")
        
        logger.info(f"Human_reviews created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating human_reviews: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating human_reviews: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Human_reviewsResponse], status_code=201)
async def create_human_reviewss_batch(
    request: Human_reviewsBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple human_reviewss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} human_reviewss")
    
    service = Human_reviewsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} human_reviewss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Human_reviewsResponse])
async def update_human_reviewss_batch(
    request: Human_reviewsBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple human_reviewss in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} human_reviewss")
    
    service = Human_reviewsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} human_reviewss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Human_reviewsResponse)
async def update_human_reviews(
    id: int,
    data: Human_reviewsUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing human_reviews (requires ownership)"""
    logger.debug(f"Updating human_reviews {id} with data: {data}")

    service = Human_reviewsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Human_reviews with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Human_reviews not found")
        
        logger.info(f"Human_reviews {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating human_reviews {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating human_reviews {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_human_reviewss_batch(
    request: Human_reviewsBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple human_reviewss by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} human_reviewss")
    
    service = Human_reviewsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} human_reviewss successfully")
        return {"message": f"Successfully deleted {deleted_count} human_reviewss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_human_reviews(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single human_reviews by ID (requires ownership)"""
    logger.debug(f"Deleting human_reviews with id: {id}")
    
    service = Human_reviewsService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Human_reviews with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Human_reviews not found")
        
        logger.info(f"Human_reviews {id} deleted successfully")
        return {"message": "Human_reviews deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting human_reviews {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")