from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float
from sqlalchemy import Date
from sqlalchemy import Boolean
from sqlalchemy import Text
from sqlalchemy import ForeignKey

from database import Base



class Farmer(Base):

    __tablename__ = "farmers"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    farmer_name = Column(
        String,
        nullable=False
    )

    mobile = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    location = Column(
        String,
        nullable=False
    )

    area = Column(
        Float,
        nullable=False
    )

    farming_mode = Column(
        String,
        default="already_sown",
        nullable=True
    )

    season = Column(
        String,
        nullable=True
    )

    crop = Column(
        String,
        nullable=True
    )

    sowing_date = Column(
        Date,
        nullable=True
    )

    district = Column(
        String,
        nullable=True
    )

    state = Column(
        String,
        nullable=True
    )

    latitude = Column(
        Float,
        nullable=True
    )

    longitude = Column(
        Float,
        nullable=True
    )

    preferred_language = Column(
        String,
        default="en",
        nullable=True
    )

    avatar = Column(
        String,
        default="default",
        nullable=True
    )

    is_profile_complete = Column(
        Boolean,
        default=True,
        nullable=True
    )


class FarmRecord(Base):

    __tablename__ = "farm_records"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    farmer_id = Column(
        Integer,
        ForeignKey("farmers.id"),
        nullable=False
    )

    crop = Column(
        String,
        nullable=False
    )

    season = Column(
        String,
        nullable=False
    )

    area = Column(
        Float,
        nullable=False
    )

    sowing_date = Column(
        Date,
        nullable=False
    )

    year = Column(
        Integer,
        nullable=False
    )


class CropJourney(Base):

    __tablename__ = "crop_journeys"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    farmer_id = Column(
        Integer,
        ForeignKey("farmers.id"),
        nullable=False,
        index=True
    )

    plot_name = Column(
        String,
        default="Main Farm Plot",
        nullable=False
    )

    crop_name = Column(
        String,
        nullable=False
    )

    farming_mode = Column(
        String,
        default="already_sown",
        nullable=False
    )

    sowing_date = Column(
        Date,
        nullable=True
    )

    sowing_window_start = Column(
        Date,
        nullable=True
    )

    sowing_window_end = Column(
        Date,
        nullable=True
    )

    growth_duration_days = Column(
        Integer,
        default=120,
        nullable=False
    )

    current_stage = Column(
        String,
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    status = Column(
        String,
        default="Active",
        nullable=False
    )

    actual_harvest_date = Column(
        Date,
        nullable=True
    )

    actual_yield_kg = Column(
        Float,
        nullable=True
    )

    notes = Column(
        Text,
        nullable=True
    )

    district = Column(
        String,
        nullable=True
    )

    season = Column(
        String,
        nullable=True
    )

    area = Column(
        Float,
        nullable=True
    )

    estimated_harvest_date = Column(
        Date,
        nullable=True
    )

    created_at = Column(
        Date,
        nullable=True
    )


class JourneyTask(Base):

    __tablename__ = "journey_tasks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    journey_id = Column(
        Integer,
        ForeignKey("crop_journeys.id"),
        nullable=False,
        index=True
    )

    farmer_id = Column(
        Integer,
        ForeignKey("farmers.id"),
        nullable=False,
        index=True
    )

    task_key = Column(
        String,
        nullable=False
    )

    task_name = Column(
        String,
        nullable=False
    )

    stage = Column(
        String,
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    why_it_matters = Column(
        Text,
        nullable=False
    )

    start_day = Column(
        Integer,
        nullable=False
    )

    end_day = Column(
        Integer,
        nullable=False
    )

    due_date = Column(
        Date,
        nullable=True
    )

    status = Column(
        String,
        default="Upcoming",
        nullable=False
    )

    completed = Column(
        Boolean,
        default=False,
        nullable=False
    )

    completed_at = Column(
        String,
        nullable=True
    )

    weather_warning = Column(
        Text,
        nullable=True
    )