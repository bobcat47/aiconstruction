import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.project_milestones import Project_milestonesService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/project_milestones", tags=["project_milestones"])


# ---------- Pydantic Schemas ----------
class Project_milestonesData(BaseModel):
    """Entity data schema (for create/update)"""
    project_id: int
    milestone_name: str
    description: str = None
    planned_start_date: Optional[date] = None
    planned_end_date: Optional[date] = None
    actual_start_date: Optional[date] = None
    actual_end_date: Optional[date] = None
    status: str
    completion_percentage: int = None
    assigned_contractor_id: int = None
    created_at: Optional[datetime] = None


class Project_milestonesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    project_id: Optional[int] = None
    milestone_name: Optional[str] = None
    description: Optional[str] = None
    planned_start_date: Optional[date] = None
    planned_end_date: Optional[date] = None
    actual_start_date: Optional[date] = None
    actual_end_date: Optional[date] = None
    status: Optional[str] = None
    completion_percentage: Optional[int] = None
    assigned_contractor_id: Optional[int] = None
    created_at: Optional[datetime] = None


class Project_milestonesResponse(BaseModel):
    """Entity response schema"""
    id: int
    project_id: int
    milestone_name: str
    description: Optional[str] = None
    planned_start_date: Optional[date] = None
    planned_end_date: Optional[date] = None
    actual_start_date: Optional[date] = None
    actual_end_date: Optional[date] = None
    status: str
    completion_percentage: Optional[int] = None
    assigned_contractor_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Project_milestonesListResponse(BaseModel):
    """List response schema"""
    items: List[Project_milestonesResponse]
    total: int
    skip: int
    limit: int


class Project_milestonesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Project_milestonesData]


class Project_milestonesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Project_milestonesUpdateData


class Project_milestonesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Project_milestonesBatchUpdateItem]


class Project_milestonesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Project_milestonesListResponse)
async def query_project_milestoness(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query project_milestoness with filtering, sorting, and pagination"""
    logger.debug(f"Querying project_milestoness: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Project_milestonesService(db)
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
        logger.debug(f"Found {result['total']} project_milestoness")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying project_milestoness: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Project_milestonesListResponse)
async def query_project_milestoness_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query project_milestoness with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying project_milestoness: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Project_milestonesService(db)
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
        logger.debug(f"Found {result['total']} project_milestoness")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying project_milestoness: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Project_milestonesResponse)
async def get_project_milestones(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single project_milestones by ID"""
    logger.debug(f"Fetching project_milestones with id: {id}, fields={fields}")
    
    service = Project_milestonesService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Project_milestones with id {id} not found")
            raise HTTPException(status_code=404, detail="Project_milestones not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching project_milestones {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Project_milestonesResponse, status_code=201)
async def create_project_milestones(
    data: Project_milestonesData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new project_milestones"""
    logger.debug(f"Creating new project_milestones with data: {data}")
    
    service = Project_milestonesService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create project_milestones")
        
        logger.info(f"Project_milestones created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating project_milestones: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating project_milestones: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Project_milestonesResponse], status_code=201)
async def create_project_milestoness_batch(
    request: Project_milestonesBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple project_milestoness in a single request"""
    logger.debug(f"Batch creating {len(request.items)} project_milestoness")
    
    service = Project_milestonesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} project_milestoness successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Project_milestonesResponse])
async def update_project_milestoness_batch(
    request: Project_milestonesBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple project_milestoness in a single request"""
    logger.debug(f"Batch updating {len(request.items)} project_milestoness")
    
    service = Project_milestonesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} project_milestoness successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Project_milestonesResponse)
async def update_project_milestones(
    id: int,
    data: Project_milestonesUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing project_milestones"""
    logger.debug(f"Updating project_milestones {id} with data: {data}")

    service = Project_milestonesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Project_milestones with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Project_milestones not found")
        
        logger.info(f"Project_milestones {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating project_milestones {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating project_milestones {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_project_milestoness_batch(
    request: Project_milestonesBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple project_milestoness by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} project_milestoness")
    
    service = Project_milestonesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} project_milestoness successfully")
        return {"message": f"Successfully deleted {deleted_count} project_milestoness", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_project_milestones(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single project_milestones by ID"""
    logger.debug(f"Deleting project_milestones with id: {id}")
    
    service = Project_milestonesService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Project_milestones with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Project_milestones not found")
        
        logger.info(f"Project_milestones {id} deleted successfully")
        return {"message": "Project_milestones deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting project_milestones {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")