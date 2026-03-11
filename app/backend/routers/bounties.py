import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.bounties import BountiesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/bounties", tags=["bounties"])


# ---------- Pydantic Schemas ----------
class BountiesData(BaseModel):
    """Entity data schema (for create/update)"""
    title: str
    description: str
    required_skills: str = None
    estimated_hours: float = None
    price_type: str
    price: float
    location: str = None
    status: str
    agent_type: str = None
    application_count: int = None
    assigned_human_id: int = None
    deadline: Optional[datetime] = None
    created_at: Optional[datetime] = None


class BountiesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[str] = None
    estimated_hours: Optional[float] = None
    price_type: Optional[str] = None
    price: Optional[float] = None
    location: Optional[str] = None
    status: Optional[str] = None
    agent_type: Optional[str] = None
    application_count: Optional[int] = None
    assigned_human_id: Optional[int] = None
    deadline: Optional[datetime] = None
    created_at: Optional[datetime] = None


class BountiesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    title: str
    description: str
    required_skills: Optional[str] = None
    estimated_hours: Optional[float] = None
    price_type: str
    price: float
    location: Optional[str] = None
    status: str
    agent_type: Optional[str] = None
    application_count: Optional[int] = None
    assigned_human_id: Optional[int] = None
    deadline: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class BountiesListResponse(BaseModel):
    """List response schema"""
    items: List[BountiesResponse]
    total: int
    skip: int
    limit: int


class BountiesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[BountiesData]


class BountiesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: BountiesUpdateData


class BountiesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[BountiesBatchUpdateItem]


class BountiesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=BountiesListResponse)
async def query_bountiess(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query bountiess with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying bountiess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = BountiesService(db)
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
        logger.debug(f"Found {result['total']} bountiess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying bountiess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=BountiesListResponse)
async def query_bountiess_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query bountiess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying bountiess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = BountiesService(db)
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
        logger.debug(f"Found {result['total']} bountiess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying bountiess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=BountiesResponse)
async def get_bounties(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single bounties by ID (user can only see their own records)"""
    logger.debug(f"Fetching bounties with id: {id}, fields={fields}")
    
    service = BountiesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Bounties with id {id} not found")
            raise HTTPException(status_code=404, detail="Bounties not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching bounties {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=BountiesResponse, status_code=201)
async def create_bounties(
    data: BountiesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new bounties"""
    logger.debug(f"Creating new bounties with data: {data}")
    
    service = BountiesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create bounties")
        
        logger.info(f"Bounties created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating bounties: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating bounties: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[BountiesResponse], status_code=201)
async def create_bountiess_batch(
    request: BountiesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple bountiess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} bountiess")
    
    service = BountiesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} bountiess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[BountiesResponse])
async def update_bountiess_batch(
    request: BountiesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple bountiess in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} bountiess")
    
    service = BountiesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} bountiess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=BountiesResponse)
async def update_bounties(
    id: int,
    data: BountiesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing bounties (requires ownership)"""
    logger.debug(f"Updating bounties {id} with data: {data}")

    service = BountiesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Bounties with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Bounties not found")
        
        logger.info(f"Bounties {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating bounties {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating bounties {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_bountiess_batch(
    request: BountiesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple bountiess by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} bountiess")
    
    service = BountiesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} bountiess successfully")
        return {"message": f"Successfully deleted {deleted_count} bountiess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_bounties(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single bounties by ID (requires ownership)"""
    logger.debug(f"Deleting bounties with id: {id}")
    
    service = BountiesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Bounties with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Bounties not found")
        
        logger.info(f"Bounties {id} deleted successfully")
        return {"message": "Bounties deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting bounties {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")