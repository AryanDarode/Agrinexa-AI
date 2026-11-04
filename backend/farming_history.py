"""
Agrinexa — Farming History API Router
Provides endpoints to list, retrieve, update, delete, and archive crop farming cycles,
record completed harvests with yield and notes, and track historical lifecycle progress.
"""

from datetime import date, datetime, timedelta
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field

from database import SessionLocal
from models import Farmer, CropJourney, JourneyTask, FarmRecord
from crop_journey import build_crop_journey_payload

router = APIRouter(prefix="/api/farming-history", tags=["Farming History"])


# ============================================================================
# Pydantic Schemas
# ============================================================================

class HarvestCompletionRequest(BaseModel):
    farmer_id: int
    actual_harvest_date: date
    actual_yield_kg: Optional[float] = None
    notes: Optional[str] = None


class UpdateCycleRequest(BaseModel):
    farmer_id: int
    plot_name: Optional[str] = None
    crop_name: Optional[str] = None
    sowing_date: Optional[date] = None
    actual_harvest_date: Optional[date] = None
    actual_yield_kg: Optional[float] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    season: Optional[str] = None
    area: Optional[float] = None


class UpdateStatusRequest(BaseModel):
    farmer_id: int
    status: str  # "Active", "Completed", "Archived", "Cancelled", "Failed"


# ============================================================================
# Helper Functions
# ============================================================================

def format_cycle_summary(journey: CropJourney, tasks: List[JourneyTask]) -> Dict[str, Any]:
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.completed)
    progress_pct = round((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0

    return {
        "id": journey.id,
        "farmer_id": journey.farmer_id,
        "plot_name": journey.plot_name,
        "crop_name": journey.crop_name,
        "farming_mode": journey.farming_mode,
        "sowing_date": journey.sowing_date.isoformat() if journey.sowing_date else None,
        "sowing_window_start": journey.sowing_window_start.isoformat() if journey.sowing_window_start else None,
        "sowing_window_end": journey.sowing_window_end.isoformat() if journey.sowing_window_end else None,
        "growth_duration_days": journey.growth_duration_days,
        "estimated_harvest_date": journey.estimated_harvest_date.isoformat() if journey.estimated_harvest_date else None,
        "actual_harvest_date": journey.actual_harvest_date.isoformat() if journey.actual_harvest_date else None,
        "actual_yield_kg": journey.actual_yield_kg,
        "notes": journey.notes,
        "district": journey.district,
        "season": journey.season,
        "area": journey.area,
        "status": journey.status or ("Active" if journey.is_active else "Completed"),
        "is_active": journey.is_active,
        "current_stage": journey.current_stage,
        "task_progress_percentage": progress_pct,
        "completed_tasks_count": completed_tasks,
        "total_tasks_count": total_tasks,
        "created_at": journey.created_at.isoformat() if journey.created_at else None
    }


# ============================================================================
# API Endpoints
# ============================================================================

@router.get("/{farmer_id}")
def list_farmer_history(
    farmer_id: int,
    status_filter: Optional[str] = Query(None, alias="status")
):
    """
    Returns all crop cycles for the given farmer, with computed summary statistics.
    Supports filtering by status (All, Active, Completed, Archived, Cancelled).
    """
    db = SessionLocal()
    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Farmer with id {farmer_id} not found"
            )

        query = db.query(CropJourney).filter(CropJourney.farmer_id == farmer_id)

        if status_filter and status_filter.lower() != "all":
            flt = status_filter.strip().capitalize()
            if flt == "Active":
                query = query.filter((CropJourney.status == "Active") | ((CropJourney.is_active == True) & (CropJourney.status == None)))
            elif flt == "Completed":
                query = query.filter(CropJourney.status == "Completed")
            elif flt == "Cancelled":
                query = query.filter(CropJourney.status == "Cancelled")
            elif flt == "Archived":
                query = query.filter((CropJourney.status == "Archived") | ((CropJourney.is_active == False) & (CropJourney.status != "Completed") & (CropJourney.status != "Cancelled")))
            else:
                query = query.filter(CropJourney.status.ilike(f"%{status_filter}%"))

        journeys = query.order_by(CropJourney.id.desc()).all()

        # Compute farmer overall statistics
        all_farmer_journeys = db.query(CropJourney).filter(CropJourney.farmer_id == farmer_id).all()
        total_cycles = len(all_farmer_journeys)
        active_cycles = sum(1 for j in all_farmer_journeys if j.is_active and (j.status or "Active") == "Active")
        completed_cycles = sum(1 for j in all_farmer_journeys if (j.status or "").lower() == "completed")
        cancelled_cycles = sum(1 for j in all_farmer_journeys if (j.status or "").lower() in ["cancelled", "failed"])
        total_yield_kg = sum((j.actual_yield_kg or 0.0) for j in all_farmer_journeys)
        total_area = sum((j.area or 0.0) for j in all_farmer_journeys)

        cycle_list = []
        for j in journeys:
            tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == j.id).all()
            cycle_list.append(format_cycle_summary(j, tasks))

        return {
            "status": "success",
            "farmer_id": farmer_id,
            "farmer_name": farmer.farmer_name,
            "stats": {
                "total_cycles": total_cycles,
                "active_cycles": active_cycles,
                "completed_cycles": completed_cycles,
                "cancelled_cycles": cancelled_cycles,
                "total_yield_kg": round(total_yield_kg, 2),
                "total_area_acres": round(total_area, 2)
            },
            "cycles": cycle_list
        }
    finally:
        db.close()


@router.get("/{farmer_id}/{journey_id}")
def get_cycle_detail(farmer_id: int, journey_id: int):
    """
    Returns detailed lifecycle data for a single crop cycle, including all tasks and stages.
    """
    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle with id {journey_id} not found for this farmer"
            )

        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        return {
            "status": "success",
            "cycle": build_crop_journey_payload(journey, tasks)
        }
    finally:
        db.close()


@router.post("/{journey_id}/complete-harvest")
def complete_harvest(journey_id: int, req: HarvestCompletionRequest):
    """
    Marks a crop cycle as Completed upon harvest confirmation, recording harvest date,
    actual yield, and post-harvest notes. Archives from active dashboard.
    """
    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == req.farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle with id {journey_id} not found or access denied"
            )

        journey.actual_harvest_date = req.actual_harvest_date
        journey.actual_yield_kg = req.actual_yield_kg
        journey.notes = req.notes
        journey.status = "Completed"
        journey.is_active = False
        journey.current_stage = "Harvest Completed"

        # Also complete any harvest-stage tasks
        harvest_tasks = db.query(JourneyTask).filter(
            JourneyTask.journey_id == journey.id,
            JourneyTask.stage.ilike("%harvest%")
        ).all()
        for ht in harvest_tasks:
            if not ht.completed:
                ht.completed = True
                ht.completed_at = datetime.now().isoformat()
                ht.status = "Completed"

        db.commit()
        db.refresh(journey)

        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        return {
            "status": "success",
            "message": f"Harvest for {journey.crop_name} confirmed and cycle archived to history.",
            "cycle": build_crop_journey_payload(journey, tasks)
        }
    finally:
        db.close()


@router.put("/{journey_id}")
def update_crop_cycle(journey_id: int, req: UpdateCycleRequest):
    """
    Updates crop cycle fields (dates, plot name, crop, yield, notes, status).
    Validates ownership by farmer_id.
    """
    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == req.farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle with id {journey_id} not found or access denied"
            )

        if req.plot_name is not None:
            journey.plot_name = req.plot_name.strip()

        if req.crop_name is not None and req.crop_name.strip():
            journey.crop_name = req.crop_name.strip()

        if req.actual_harvest_date is not None:
            journey.actual_harvest_date = req.actual_harvest_date

        if req.actual_yield_kg is not None:
            journey.actual_yield_kg = req.actual_yield_kg

        if req.notes is not None:
            journey.notes = req.notes

        if req.season is not None:
            journey.season = req.season

        if req.area is not None:
            journey.area = req.area

        if req.status is not None:
            journey.status = req.status
            if req.status == "Active":
                journey.is_active = True
            elif req.status in ["Completed", "Archived", "Cancelled", "Failed"]:
                journey.is_active = False

        if req.sowing_date is not None:
            journey.sowing_date = req.sowing_date
            if journey.growth_duration_days:
                journey.estimated_harvest_date = req.sowing_date + timedelta(days=journey.growth_duration_days)

            # Recalculate task due dates
            tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
            for t in tasks:
                t.due_date = req.sowing_date + timedelta(days=t.start_day)

        db.commit()
        db.refresh(journey)

        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        return {
            "status": "success",
            "message": "Crop cycle updated successfully",
            "cycle": build_crop_journey_payload(journey, tasks)
        }
    finally:
        db.close()


@router.put("/{journey_id}/status")
def update_cycle_status(journey_id: int, req: UpdateStatusRequest):
    """
    Quick status update (e.g. Cancelled, Active, Completed, Archived).
    """
    valid_statuses = ["Active", "Completed", "Archived", "Cancelled", "Failed"]
    target_status = req.status.strip().capitalize()
    if target_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{req.status}'. Must be one of {valid_statuses}"
        )

    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == req.farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle with id {journey_id} not found or access denied"
            )

        journey.status = target_status
        journey.is_active = (target_status == "Active")
        db.commit()
        db.refresh(journey)

        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        return {
            "status": "success",
            "message": f"Cycle status updated to {target_status}",
            "cycle": build_crop_journey_payload(journey, tasks)
        }
    finally:
        db.close()


@router.delete("/{journey_id}")
def delete_crop_cycle(
    journey_id: int,
    farmer_id: int = Query(..., description="ID of the authenticated farmer")
):
    """
    Deletes a crop cycle and its associated lifecycle tasks.
    Enforces farmer ownership.
    """
    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle with id {journey_id} not found or access denied"
            )

        crop_name = journey.crop_name

        # Cascade delete associated tasks
        db.query(JourneyTask).filter(JourneyTask.journey_id == journey_id).delete(synchronize_session=False)

        # Delete journey record
        db.delete(journey)
        db.commit()

        return {
            "status": "success",
            "message": f"Crop cycle for {crop_name} (ID: {journey_id}) deleted successfully",
            "journey_id": journey_id
        }
    finally:
        db.close()
