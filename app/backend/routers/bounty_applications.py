import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.bounty_applications import Bounty_applicationsService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/bounty_applications", tags=["bounty_applications"])


# ---------- Pydantic Schemas ----------
class Bounty_applicationsData(BaseModel):
    """Entity data schema (for create/update)"""
    bounty_id: int
    human_profile_id: int = None
    cover_message: str = None
    proposed_rate: float = None
    estimated_completion: str = None
    status: str
    created_at: Optional[datetime] = None


class Bounty_applicationsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    bounty_id: Optional[int] = None
    human_profile_id: Optional[int] = None
    cover_message: Optional[str] = None
    proposed_rate: Optional[float] = None
    estimated_completion: Optional[str] = None
    status: Optional[str] = None
    created_at: Optional[datetime] = None


class Bounty_applicationsResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    bounty_id: int
    human_profile_id: Optional[int] = None
    cover_message: Optional[str] = None
    proposed_rate: Optional[float] = None
    estimated_completion: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Bounty_applicationsListResponse(BaseModel):
    """List response schema"""
    items: List[Bounty_applicationsResponse]
    total: int
    skip: int
    limit: int


class Bounty_applicationsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Bounty_applicationsData]


class Bounty_applicationsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Bounty_applicationsUpdateData


class Bounty_applicationsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Bounty_applicationsBatchUpdateItem]


class Bounty_applicationsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Bounty_applicationsListResponse)
async def query_bounty_applicationss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query bounty_applicationss with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying bounty_applicationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Bounty_applicationsService(db)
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
        logger.debug(f"Found {result['total']} bounty_applicationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying bounty_applicationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Bounty_applicationsListResponse)
async def query_bounty_applicationss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query bounty_applicationss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying bounty_applicationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Bounty_applicationsService(db)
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
        logger.debug(f"Found {result['total']} bounty_applicationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying bounty_applicationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Bounty_applicationsResponse)
async def get_bounty_applications(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single bounty_applications by ID (user can only see their own records)"""
    logger.debug(f"Fetching bounty_applications with id: {id}, fields={fields}")
    
    service = Bounty_applicationsService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Bounty_applications with id {id} not found")
            raise HTTPException(status_code=404, detail="Bounty_applications not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching bounty_applications {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Bounty_applicationsResponse, status_code=201)
async def create_bounty_applications(
    data: Bounty_applicationsData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new bounty_applications"""
    logger.debug(f"Creating new bounty_applications with data: {data}")
    
    service = Bounty_applicationsService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create bounty_applications")
        
        logger.info(f"Bounty_applications created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating bounty_applications: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating bounty_applications: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Bounty_applicationsResponse], status_code=201)
async def create_bounty_applicationss_batch(
    request: Bounty_applicationsBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple bounty_applicationss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} bounty_applicationss")
    
    service = Bounty_applicationsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} bounty_applicationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Bounty_applicationsResponse])
async def update_bounty_applicationss_batch(
    request: Bounty_applicationsBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple bounty_applicationss in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} bounty_applicationss")
    
    service = Bounty_applicationsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} bounty_applicationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Bounty_applicationsResponse)
async def update_bounty_applications(
    id: int,
    data: Bounty_applicationsUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing bounty_applications (requires ownership)"""
    logger.debug(f"Updating bounty_applications {id} with data: {data}")

    service = Bounty_applicationsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Bounty_applications with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Bounty_applications not found")
        
        logger.info(f"Bounty_applications {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating bounty_applications {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating bounty_applications {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_bounty_applicationss_batch(
    request: Bounty_applicationsBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple bounty_applicationss by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} bounty_applicationss")
    
    service = Bounty_applicationsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} bounty_applicationss successfully")
        return {"message": f"Successfully deleted {deleted_count} bounty_applicationss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_bounty_applications(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single bounty_applications by ID (requires ownership)"""
    logger.debug(f"Deleting bounty_applications with id: {id}")
    
    service = Bounty_applicationsService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Bounty_applications with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Bounty_applications not found")
        
        logger.info(f"Bounty_applications {id} deleted successfully")
        return {"message": "Bounty_applications deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting bounty_applications {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")