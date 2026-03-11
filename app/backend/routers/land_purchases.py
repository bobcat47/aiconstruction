import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.land_purchases import Land_purchasesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/land_purchases", tags=["land_purchases"])


# ---------- Pydantic Schemas ----------
class Land_purchasesData(BaseModel):
    """Entity data schema (for create/update)"""
    land_parcel_id: int
    purchase_price: float
    currency: str
    payment_method: str
    transaction_id: str = None
    status: str
    purchase_date: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Land_purchasesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    land_parcel_id: Optional[int] = None
    purchase_price: Optional[float] = None
    currency: Optional[str] = None
    payment_method: Optional[str] = None
    transaction_id: Optional[str] = None
    status: Optional[str] = None
    purchase_date: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Land_purchasesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    land_parcel_id: int
    purchase_price: float
    currency: str
    payment_method: str
    transaction_id: Optional[str] = None
    status: str
    purchase_date: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Land_purchasesListResponse(BaseModel):
    """List response schema"""
    items: List[Land_purchasesResponse]
    total: int
    skip: int
    limit: int


class Land_purchasesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Land_purchasesData]


class Land_purchasesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Land_purchasesUpdateData


class Land_purchasesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Land_purchasesBatchUpdateItem]


class Land_purchasesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Land_purchasesListResponse)
async def query_land_purchasess(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query land_purchasess with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying land_purchasess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Land_purchasesService(db)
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
        logger.debug(f"Found {result['total']} land_purchasess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying land_purchasess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Land_purchasesListResponse)
async def query_land_purchasess_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query land_purchasess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying land_purchasess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Land_purchasesService(db)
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
        logger.debug(f"Found {result['total']} land_purchasess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying land_purchasess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Land_purchasesResponse)
async def get_land_purchases(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single land_purchases by ID (user can only see their own records)"""
    logger.debug(f"Fetching land_purchases with id: {id}, fields={fields}")
    
    service = Land_purchasesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Land_purchases with id {id} not found")
            raise HTTPException(status_code=404, detail="Land_purchases not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching land_purchases {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Land_purchasesResponse, status_code=201)
async def create_land_purchases(
    data: Land_purchasesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new land_purchases"""
    logger.debug(f"Creating new land_purchases with data: {data}")
    
    service = Land_purchasesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create land_purchases")
        
        logger.info(f"Land_purchases created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating land_purchases: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating land_purchases: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Land_purchasesResponse], status_code=201)
async def create_land_purchasess_batch(
    request: Land_purchasesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple land_purchasess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} land_purchasess")
    
    service = Land_purchasesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} land_purchasess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Land_purchasesResponse])
async def update_land_purchasess_batch(
    request: Land_purchasesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple land_purchasess in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} land_purchasess")
    
    service = Land_purchasesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} land_purchasess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Land_purchasesResponse)
async def update_land_purchases(
    id: int,
    data: Land_purchasesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing land_purchases (requires ownership)"""
    logger.debug(f"Updating land_purchases {id} with data: {data}")

    service = Land_purchasesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Land_purchases with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Land_purchases not found")
        
        logger.info(f"Land_purchases {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating land_purchases {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating land_purchases {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_land_purchasess_batch(
    request: Land_purchasesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple land_purchasess by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} land_purchasess")
    
    service = Land_purchasesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} land_purchasess successfully")
        return {"message": f"Successfully deleted {deleted_count} land_purchasess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_land_purchases(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single land_purchases by ID (requires ownership)"""
    logger.debug(f"Deleting land_purchases with id: {id}")
    
    service = Land_purchasesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Land_purchases with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Land_purchases not found")
        
        logger.info(f"Land_purchases {id} deleted successfully")
        return {"message": "Land_purchases deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting land_purchases {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")