import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.land_parcels import Land_parcelsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/land_parcels", tags=["land_parcels"])


# ---------- Pydantic Schemas ----------
class Land_parcelsData(BaseModel):
    """Entity data schema (for create/update)"""
    title: str
    location: str
    size: str
    price: float
    zoning: str
    status: str
    latitude: float = None
    longitude: float = None
    description: str = None
    utilities: str = None
    image_url: str = None
    created_at: Optional[datetime] = None


class Land_parcelsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    title: Optional[str] = None
    location: Optional[str] = None
    size: Optional[str] = None
    price: Optional[float] = None
    zoning: Optional[str] = None
    status: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: Optional[str] = None
    utilities: Optional[str] = None
    image_url: Optional[str] = None
    created_at: Optional[datetime] = None


class Land_parcelsResponse(BaseModel):
    """Entity response schema"""
    id: int
    title: str
    location: str
    size: str
    price: float
    zoning: str
    status: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: Optional[str] = None
    utilities: Optional[str] = None
    image_url: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Land_parcelsListResponse(BaseModel):
    """List response schema"""
    items: List[Land_parcelsResponse]
    total: int
    skip: int
    limit: int


class Land_parcelsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Land_parcelsData]


class Land_parcelsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Land_parcelsUpdateData


class Land_parcelsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Land_parcelsBatchUpdateItem]


class Land_parcelsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Land_parcelsListResponse)
async def query_land_parcelss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query land_parcelss with filtering, sorting, and pagination"""
    logger.debug(f"Querying land_parcelss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Land_parcelsService(db)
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
        )
        logger.debug(f"Found {result['total']} land_parcelss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying land_parcelss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Land_parcelsListResponse)
async def query_land_parcelss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query land_parcelss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying land_parcelss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Land_parcelsService(db)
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
        logger.debug(f"Found {result['total']} land_parcelss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying land_parcelss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Land_parcelsResponse)
async def get_land_parcels(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single land_parcels by ID"""
    logger.debug(f"Fetching land_parcels with id: {id}, fields={fields}")
    
    service = Land_parcelsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Land_parcels with id {id} not found")
            raise HTTPException(status_code=404, detail="Land_parcels not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching land_parcels {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Land_parcelsResponse, status_code=201)
async def create_land_parcels(
    data: Land_parcelsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new land_parcels"""
    logger.debug(f"Creating new land_parcels with data: {data}")
    
    service = Land_parcelsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create land_parcels")
        
        logger.info(f"Land_parcels created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating land_parcels: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating land_parcels: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Land_parcelsResponse], status_code=201)
async def create_land_parcelss_batch(
    request: Land_parcelsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple land_parcelss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} land_parcelss")
    
    service = Land_parcelsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} land_parcelss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Land_parcelsResponse])
async def update_land_parcelss_batch(
    request: Land_parcelsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple land_parcelss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} land_parcelss")
    
    service = Land_parcelsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} land_parcelss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Land_parcelsResponse)
async def update_land_parcels(
    id: int,
    data: Land_parcelsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing land_parcels"""
    logger.debug(f"Updating land_parcels {id} with data: {data}")

    service = Land_parcelsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Land_parcels with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Land_parcels not found")
        
        logger.info(f"Land_parcels {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating land_parcels {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating land_parcels {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_land_parcelss_batch(
    request: Land_parcelsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple land_parcelss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} land_parcelss")
    
    service = Land_parcelsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} land_parcelss successfully")
        return {"message": f"Successfully deleted {deleted_count} land_parcelss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_land_parcels(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single land_parcels by ID"""
    logger.debug(f"Deleting land_parcels with id: {id}")
    
    service = Land_parcelsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Land_parcels with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Land_parcels not found")
        
        logger.info(f"Land_parcels {id} deleted successfully")
        return {"message": "Land_parcels deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting land_parcels {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")