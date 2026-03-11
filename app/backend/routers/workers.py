import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.workers import WorkersService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/workers", tags=["workers"])


# ---------- Pydantic Schemas ----------
class WorkersData(BaseModel):
    """Entity data schema (for create/update)"""
    name: str
    specialty: str
    experience: str = None
    hourly_rate: float
    rating: float = None
    location: str = None
    availability: str
    skills: str = None
    completed_projects: int = None
    image_url: str = None
    bio: str = None
    created_at: Optional[datetime] = None


class WorkersUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    name: Optional[str] = None
    specialty: Optional[str] = None
    experience: Optional[str] = None
    hourly_rate: Optional[float] = None
    rating: Optional[float] = None
    location: Optional[str] = None
    availability: Optional[str] = None
    skills: Optional[str] = None
    completed_projects: Optional[int] = None
    image_url: Optional[str] = None
    bio: Optional[str] = None
    created_at: Optional[datetime] = None


class WorkersResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    name: str
    specialty: str
    experience: Optional[str] = None
    hourly_rate: float
    rating: Optional[float] = None
    location: Optional[str] = None
    availability: str
    skills: Optional[str] = None
    completed_projects: Optional[int] = None
    image_url: Optional[str] = None
    bio: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class WorkersListResponse(BaseModel):
    """List response schema"""
    items: List[WorkersResponse]
    total: int
    skip: int
    limit: int


class WorkersBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[WorkersData]


class WorkersBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: WorkersUpdateData


class WorkersBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[WorkersBatchUpdateItem]


class WorkersBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=WorkersListResponse)
async def query_workerss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query workerss with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying workerss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = WorkersService(db)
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
        logger.debug(f"Found {result['total']} workerss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying workerss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=WorkersListResponse)
async def query_workerss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query workerss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying workerss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = WorkersService(db)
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
        logger.debug(f"Found {result['total']} workerss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying workerss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=WorkersResponse)
async def get_workers(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single workers by ID (user can only see their own records)"""
    logger.debug(f"Fetching workers with id: {id}, fields={fields}")
    
    service = WorkersService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Workers with id {id} not found")
            raise HTTPException(status_code=404, detail="Workers not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching workers {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=WorkersResponse, status_code=201)
async def create_workers(
    data: WorkersData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new workers"""
    logger.debug(f"Creating new workers with data: {data}")
    
    service = WorkersService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create workers")
        
        logger.info(f"Workers created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating workers: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating workers: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[WorkersResponse], status_code=201)
async def create_workerss_batch(
    request: WorkersBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple workerss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} workerss")
    
    service = WorkersService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} workerss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[WorkersResponse])
async def update_workerss_batch(
    request: WorkersBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple workerss in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} workerss")
    
    service = WorkersService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} workerss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=WorkersResponse)
async def update_workers(
    id: int,
    data: WorkersUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing workers (requires ownership)"""
    logger.debug(f"Updating workers {id} with data: {data}")

    service = WorkersService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Workers with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Workers not found")
        
        logger.info(f"Workers {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating workers {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating workers {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_workerss_batch(
    request: WorkersBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple workerss by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} workerss")
    
    service = WorkersService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} workerss successfully")
        return {"message": f"Successfully deleted {deleted_count} workerss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_workers(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single workers by ID (requires ownership)"""
    logger.debug(f"Deleting workers with id: {id}")
    
    service = WorkersService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Workers with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Workers not found")
        
        logger.info(f"Workers {id} deleted successfully")
        return {"message": "Workers deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting workers {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")