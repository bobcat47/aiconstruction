import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.verification_requests import Verification_requestsService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/verification_requests", tags=["verification_requests"])


# ---------- Pydantic Schemas ----------
class Verification_requestsData(BaseModel):
    """Entity data schema (for create/update)"""
    user_type: str
    status: str
    verification_fee: float = None
    payment_method: str = None
    transaction_hash: str = None
    documents: str = None
    reason: str = None
    admin_notes: str = None
    verified_at: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Verification_requestsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    user_type: Optional[str] = None
    status: Optional[str] = None
    verification_fee: Optional[float] = None
    payment_method: Optional[str] = None
    transaction_hash: Optional[str] = None
    documents: Optional[str] = None
    reason: Optional[str] = None
    admin_notes: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Verification_requestsResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    user_type: str
    status: str
    verification_fee: Optional[float] = None
    payment_method: Optional[str] = None
    transaction_hash: Optional[str] = None
    documents: Optional[str] = None
    reason: Optional[str] = None
    admin_notes: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Verification_requestsListResponse(BaseModel):
    """List response schema"""
    items: List[Verification_requestsResponse]
    total: int
    skip: int
    limit: int


class Verification_requestsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Verification_requestsData]


class Verification_requestsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Verification_requestsUpdateData


class Verification_requestsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Verification_requestsBatchUpdateItem]


class Verification_requestsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Verification_requestsListResponse)
async def query_verification_requestss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query verification_requestss with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying verification_requestss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Verification_requestsService(db)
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
        logger.debug(f"Found {result['total']} verification_requestss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying verification_requestss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Verification_requestsListResponse)
async def query_verification_requestss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query verification_requestss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying verification_requestss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Verification_requestsService(db)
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
        logger.debug(f"Found {result['total']} verification_requestss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying verification_requestss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Verification_requestsResponse)
async def get_verification_requests(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single verification_requests by ID (user can only see their own records)"""
    logger.debug(f"Fetching verification_requests with id: {id}, fields={fields}")
    
    service = Verification_requestsService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Verification_requests with id {id} not found")
            raise HTTPException(status_code=404, detail="Verification_requests not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching verification_requests {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Verification_requestsResponse, status_code=201)
async def create_verification_requests(
    data: Verification_requestsData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new verification_requests"""
    logger.debug(f"Creating new verification_requests with data: {data}")
    
    service = Verification_requestsService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create verification_requests")
        
        logger.info(f"Verification_requests created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating verification_requests: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating verification_requests: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Verification_requestsResponse], status_code=201)
async def create_verification_requestss_batch(
    request: Verification_requestsBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple verification_requestss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} verification_requestss")
    
    service = Verification_requestsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} verification_requestss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Verification_requestsResponse])
async def update_verification_requestss_batch(
    request: Verification_requestsBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple verification_requestss in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} verification_requestss")
    
    service = Verification_requestsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} verification_requestss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Verification_requestsResponse)
async def update_verification_requests(
    id: int,
    data: Verification_requestsUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing verification_requests (requires ownership)"""
    logger.debug(f"Updating verification_requests {id} with data: {data}")

    service = Verification_requestsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Verification_requests with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Verification_requests not found")
        
        logger.info(f"Verification_requests {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating verification_requests {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating verification_requests {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_verification_requestss_batch(
    request: Verification_requestsBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple verification_requestss by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} verification_requestss")
    
    service = Verification_requestsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} verification_requestss successfully")
        return {"message": f"Successfully deleted {deleted_count} verification_requestss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_verification_requests(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single verification_requests by ID (requires ownership)"""
    logger.debug(f"Deleting verification_requests with id: {id}")
    
    service = Verification_requestsService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Verification_requests with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Verification_requests not found")
        
        logger.info(f"Verification_requests {id} deleted successfully")
        return {"message": "Verification_requests deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting verification_requests {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")