import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.public_records import Public_recordsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/public_records", tags=["public_records"])


# ---------- Pydantic Schemas ----------
class Public_recordsData(BaseModel):
    """Entity data schema (for create/update)"""
    parcel_id: str
    county: str
    state: str
    owner_name: str = None
    assessed_value: float = None
    acreage: float = None
    zoning: str = None
    tax_status: str = None
    last_sale_date: Optional[date] = None
    last_sale_price: float = None
    foreclosure_status: str = None
    data_source: str
    last_updated: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Public_recordsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    parcel_id: Optional[str] = None
    county: Optional[str] = None
    state: Optional[str] = None
    owner_name: Optional[str] = None
    assessed_value: Optional[float] = None
    acreage: Optional[float] = None
    zoning: Optional[str] = None
    tax_status: Optional[str] = None
    last_sale_date: Optional[date] = None
    last_sale_price: Optional[float] = None
    foreclosure_status: Optional[str] = None
    data_source: Optional[str] = None
    last_updated: Optional[datetime] = None
    created_at: Optional[datetime] = None


class Public_recordsResponse(BaseModel):
    """Entity response schema"""
    id: int
    parcel_id: str
    county: str
    state: str
    owner_name: Optional[str] = None
    assessed_value: Optional[float] = None
    acreage: Optional[float] = None
    zoning: Optional[str] = None
    tax_status: Optional[str] = None
    last_sale_date: Optional[date] = None
    last_sale_price: Optional[float] = None
    foreclosure_status: Optional[str] = None
    data_source: str
    last_updated: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Public_recordsListResponse(BaseModel):
    """List response schema"""
    items: List[Public_recordsResponse]
    total: int
    skip: int
    limit: int


class Public_recordsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Public_recordsData]


class Public_recordsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Public_recordsUpdateData


class Public_recordsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Public_recordsBatchUpdateItem]


class Public_recordsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Public_recordsListResponse)
async def query_public_recordss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query public_recordss with filtering, sorting, and pagination"""
    logger.debug(f"Querying public_recordss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Public_recordsService(db)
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
        logger.debug(f"Found {result['total']} public_recordss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying public_recordss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Public_recordsListResponse)
async def query_public_recordss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query public_recordss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying public_recordss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Public_recordsService(db)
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
        logger.debug(f"Found {result['total']} public_recordss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying public_recordss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Public_recordsResponse)
async def get_public_records(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single public_records by ID"""
    logger.debug(f"Fetching public_records with id: {id}, fields={fields}")
    
    service = Public_recordsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Public_records with id {id} not found")
            raise HTTPException(status_code=404, detail="Public_records not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching public_records {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Public_recordsResponse, status_code=201)
async def create_public_records(
    data: Public_recordsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new public_records"""
    logger.debug(f"Creating new public_records with data: {data}")
    
    service = Public_recordsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create public_records")
        
        logger.info(f"Public_records created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating public_records: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating public_records: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Public_recordsResponse], status_code=201)
async def create_public_recordss_batch(
    request: Public_recordsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple public_recordss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} public_recordss")
    
    service = Public_recordsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} public_recordss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Public_recordsResponse])
async def update_public_recordss_batch(
    request: Public_recordsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple public_recordss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} public_recordss")
    
    service = Public_recordsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} public_recordss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Public_recordsResponse)
async def update_public_records(
    id: int,
    data: Public_recordsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing public_records"""
    logger.debug(f"Updating public_records {id} with data: {data}")

    service = Public_recordsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Public_records with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Public_records not found")
        
        logger.info(f"Public_records {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating public_records {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating public_records {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_public_recordss_batch(
    request: Public_recordsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple public_recordss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} public_recordss")
    
    service = Public_recordsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} public_recordss successfully")
        return {"message": f"Successfully deleted {deleted_count} public_recordss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_public_records(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single public_records by ID"""
    logger.debug(f"Deleting public_records with id: {id}")
    
    service = Public_recordsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Public_records with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Public_records not found")
        
        logger.info(f"Public_records {id} deleted successfully")
        return {"message": "Public_records deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting public_records {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")