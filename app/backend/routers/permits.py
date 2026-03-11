import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.permits import PermitsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/permits", tags=["permits"])


# ---------- Pydantic Schemas ----------
class PermitsData(BaseModel):
    """Entity data schema (for create/update)"""
    project_id: int
    permit_type: str
    permit_number: str = None
    jurisdiction: str = None
    application_date: Optional[date] = None
    approval_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: str
    cost: float = None
    notes: str = None
    created_at: Optional[datetime] = None


class PermitsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    project_id: Optional[int] = None
    permit_type: Optional[str] = None
    permit_number: Optional[str] = None
    jurisdiction: Optional[str] = None
    application_date: Optional[date] = None
    approval_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: Optional[str] = None
    cost: Optional[float] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None


class PermitsResponse(BaseModel):
    """Entity response schema"""
    id: int
    project_id: int
    permit_type: str
    permit_number: Optional[str] = None
    jurisdiction: Optional[str] = None
    application_date: Optional[date] = None
    approval_date: Optional[date] = None
    expiry_date: Optional[date] = None
    status: str
    cost: Optional[float] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PermitsListResponse(BaseModel):
    """List response schema"""
    items: List[PermitsResponse]
    total: int
    skip: int
    limit: int


class PermitsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[PermitsData]


class PermitsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: PermitsUpdateData


class PermitsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[PermitsBatchUpdateItem]


class PermitsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=PermitsListResponse)
async def query_permitss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query permitss with filtering, sorting, and pagination"""
    logger.debug(f"Querying permitss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = PermitsService(db)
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
        logger.debug(f"Found {result['total']} permitss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying permitss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=PermitsListResponse)
async def query_permitss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query permitss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying permitss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = PermitsService(db)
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
        logger.debug(f"Found {result['total']} permitss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying permitss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=PermitsResponse)
async def get_permits(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single permits by ID"""
    logger.debug(f"Fetching permits with id: {id}, fields={fields}")
    
    service = PermitsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Permits with id {id} not found")
            raise HTTPException(status_code=404, detail="Permits not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching permits {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=PermitsResponse, status_code=201)
async def create_permits(
    data: PermitsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new permits"""
    logger.debug(f"Creating new permits with data: {data}")
    
    service = PermitsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create permits")
        
        logger.info(f"Permits created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating permits: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating permits: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[PermitsResponse], status_code=201)
async def create_permitss_batch(
    request: PermitsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple permitss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} permitss")
    
    service = PermitsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} permitss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[PermitsResponse])
async def update_permitss_batch(
    request: PermitsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple permitss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} permitss")
    
    service = PermitsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} permitss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=PermitsResponse)
async def update_permits(
    id: int,
    data: PermitsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing permits"""
    logger.debug(f"Updating permits {id} with data: {data}")

    service = PermitsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Permits with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Permits not found")
        
        logger.info(f"Permits {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating permits {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating permits {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_permitss_batch(
    request: PermitsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple permitss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} permitss")
    
    service = PermitsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} permitss successfully")
        return {"message": f"Successfully deleted {deleted_count} permitss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_permits(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single permits by ID"""
    logger.debug(f"Deleting permits with id: {id}")
    
    service = PermitsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Permits with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Permits not found")
        
        logger.info(f"Permits {id} deleted successfully")
        return {"message": "Permits deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting permits {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")