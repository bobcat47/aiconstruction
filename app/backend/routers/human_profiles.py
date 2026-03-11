import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.human_profiles import Human_profilesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/human_profiles", tags=["human_profiles"])


# ---------- Pydantic Schemas ----------
class Human_profilesData(BaseModel):
    """Entity data schema (for create/update)"""
    display_name: str
    location: str = None
    skills: str
    hourly_rate: float
    bio: str = None
    avatar_url: str = None
    availability_status: str = None
    wallet_type: str = None
    wallet_address: str = None
    rating: float = None
    total_reviews: int = None
    total_tasks_completed: int = None
    verified: bool = None
    created_at: Optional[datetime] = None


class Human_profilesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    display_name: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[str] = None
    hourly_rate: Optional[float] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    availability_status: Optional[str] = None
    wallet_type: Optional[str] = None
    wallet_address: Optional[str] = None
    rating: Optional[float] = None
    total_reviews: Optional[int] = None
    total_tasks_completed: Optional[int] = None
    verified: Optional[bool] = None
    created_at: Optional[datetime] = None


class Human_profilesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    display_name: str
    location: Optional[str] = None
    skills: str
    hourly_rate: float
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    availability_status: Optional[str] = None
    wallet_type: Optional[str] = None
    wallet_address: Optional[str] = None
    rating: Optional[float] = None
    total_reviews: Optional[int] = None
    total_tasks_completed: Optional[int] = None
    verified: Optional[bool] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Human_profilesListResponse(BaseModel):
    """List response schema"""
    items: List[Human_profilesResponse]
    total: int
    skip: int
    limit: int


class Human_profilesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Human_profilesData]


class Human_profilesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Human_profilesUpdateData


class Human_profilesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Human_profilesBatchUpdateItem]


class Human_profilesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Human_profilesListResponse)
async def query_human_profiless(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query human_profiless with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying human_profiless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Human_profilesService(db)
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
        logger.debug(f"Found {result['total']} human_profiless")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying human_profiless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Human_profilesListResponse)
async def query_human_profiless_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query human_profiless with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying human_profiless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Human_profilesService(db)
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
        logger.debug(f"Found {result['total']} human_profiless")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying human_profiless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Human_profilesResponse)
async def get_human_profiles(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single human_profiles by ID (user can only see their own records)"""
    logger.debug(f"Fetching human_profiles with id: {id}, fields={fields}")
    
    service = Human_profilesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Human_profiles with id {id} not found")
            raise HTTPException(status_code=404, detail="Human_profiles not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching human_profiles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Human_profilesResponse, status_code=201)
async def create_human_profiles(
    data: Human_profilesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new human_profiles"""
    logger.debug(f"Creating new human_profiles with data: {data}")
    
    service = Human_profilesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create human_profiles")
        
        logger.info(f"Human_profiles created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating human_profiles: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating human_profiles: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Human_profilesResponse], status_code=201)
async def create_human_profiless_batch(
    request: Human_profilesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple human_profiless in a single request"""
    logger.debug(f"Batch creating {len(request.items)} human_profiless")
    
    service = Human_profilesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} human_profiless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Human_profilesResponse])
async def update_human_profiless_batch(
    request: Human_profilesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple human_profiless in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} human_profiless")
    
    service = Human_profilesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} human_profiless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Human_profilesResponse)
async def update_human_profiles(
    id: int,
    data: Human_profilesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing human_profiles (requires ownership)"""
    logger.debug(f"Updating human_profiles {id} with data: {data}")

    service = Human_profilesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Human_profiles with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Human_profiles not found")
        
        logger.info(f"Human_profiles {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating human_profiles {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating human_profiles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_human_profiless_batch(
    request: Human_profilesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple human_profiless by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} human_profiless")
    
    service = Human_profilesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} human_profiless successfully")
        return {"message": f"Successfully deleted {deleted_count} human_profiless", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_human_profiles(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single human_profiles by ID (requires ownership)"""
    logger.debug(f"Deleting human_profiles with id: {id}")
    
    service = Human_profilesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Human_profiles with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Human_profiles not found")
        
        logger.info(f"Human_profiles {id} deleted successfully")
        return {"message": "Human_profiles deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting human_profiles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")