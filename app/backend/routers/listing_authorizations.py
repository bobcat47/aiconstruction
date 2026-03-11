import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.listing_authorizations import Listing_authorizationsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/listing_authorizations", tags=["listing_authorizations"])


# ---------- Pydantic Schemas ----------
class Listing_authorizationsData(BaseModel):
    """Entity data schema (for create/update)"""
    land_parcel_id: int
    broker_id: int
    authorization_type: str
    authorization_document_url: str = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    commission_rate: float = None
    status: str
    created_at: Optional[datetime] = None


class Listing_authorizationsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    land_parcel_id: Optional[int] = None
    broker_id: Optional[int] = None
    authorization_type: Optional[str] = None
    authorization_document_url: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    commission_rate: Optional[float] = None
    status: Optional[str] = None
    created_at: Optional[datetime] = None


class Listing_authorizationsResponse(BaseModel):
    """Entity response schema"""
    id: int
    land_parcel_id: int
    broker_id: int
    authorization_type: str
    authorization_document_url: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    commission_rate: Optional[float] = None
    status: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Listing_authorizationsListResponse(BaseModel):
    """List response schema"""
    items: List[Listing_authorizationsResponse]
    total: int
    skip: int
    limit: int


class Listing_authorizationsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Listing_authorizationsData]


class Listing_authorizationsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Listing_authorizationsUpdateData


class Listing_authorizationsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Listing_authorizationsBatchUpdateItem]


class Listing_authorizationsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Listing_authorizationsListResponse)
async def query_listing_authorizationss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query listing_authorizationss with filtering, sorting, and pagination"""
    logger.debug(f"Querying listing_authorizationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Listing_authorizationsService(db)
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
        logger.debug(f"Found {result['total']} listing_authorizationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying listing_authorizationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Listing_authorizationsListResponse)
async def query_listing_authorizationss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query listing_authorizationss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying listing_authorizationss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Listing_authorizationsService(db)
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
        logger.debug(f"Found {result['total']} listing_authorizationss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying listing_authorizationss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Listing_authorizationsResponse)
async def get_listing_authorizations(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single listing_authorizations by ID"""
    logger.debug(f"Fetching listing_authorizations with id: {id}, fields={fields}")
    
    service = Listing_authorizationsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Listing_authorizations with id {id} not found")
            raise HTTPException(status_code=404, detail="Listing_authorizations not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching listing_authorizations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Listing_authorizationsResponse, status_code=201)
async def create_listing_authorizations(
    data: Listing_authorizationsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new listing_authorizations"""
    logger.debug(f"Creating new listing_authorizations with data: {data}")
    
    service = Listing_authorizationsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create listing_authorizations")
        
        logger.info(f"Listing_authorizations created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating listing_authorizations: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating listing_authorizations: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Listing_authorizationsResponse], status_code=201)
async def create_listing_authorizationss_batch(
    request: Listing_authorizationsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple listing_authorizationss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} listing_authorizationss")
    
    service = Listing_authorizationsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} listing_authorizationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Listing_authorizationsResponse])
async def update_listing_authorizationss_batch(
    request: Listing_authorizationsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple listing_authorizationss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} listing_authorizationss")
    
    service = Listing_authorizationsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} listing_authorizationss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Listing_authorizationsResponse)
async def update_listing_authorizations(
    id: int,
    data: Listing_authorizationsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing listing_authorizations"""
    logger.debug(f"Updating listing_authorizations {id} with data: {data}")

    service = Listing_authorizationsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Listing_authorizations with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Listing_authorizations not found")
        
        logger.info(f"Listing_authorizations {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating listing_authorizations {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating listing_authorizations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_listing_authorizationss_batch(
    request: Listing_authorizationsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple listing_authorizationss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} listing_authorizationss")
    
    service = Listing_authorizationsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} listing_authorizationss successfully")
        return {"message": f"Successfully deleted {deleted_count} listing_authorizationss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_listing_authorizations(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single listing_authorizations by ID"""
    logger.debug(f"Deleting listing_authorizations with id: {id}")
    
    service = Listing_authorizationsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Listing_authorizations with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Listing_authorizations not found")
        
        logger.info(f"Listing_authorizations {id} deleted successfully")
        return {"message": "Listing_authorizations deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting listing_authorizations {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")