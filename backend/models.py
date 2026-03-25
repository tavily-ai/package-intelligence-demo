"""Pydantic models for the library intelligence report."""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class ResearchRequest(BaseModel):
    package_name: str
    ecosystem: Optional[str] = None


class Source(BaseModel):
    title: str
    url: str
    favicon: Optional[str] = None


class OverviewData(BaseModel):
    description: Optional[str] = None
    maintainers: Optional[str] = None
    stars_downloads: Optional[str] = None
    current_version: Optional[str] = None
    release_cadence: Optional[str] = None
    license: Optional[str] = None
    funding: Optional[str] = None
    language_runtime: Optional[str] = None
    summary: Optional[str] = None


class SecurityData(BaseModel):
    known_cves: Optional[str] = None
    advisories: Optional[str] = None
    supply_chain_risks: Optional[str] = None
    dependency_analysis: Optional[str] = None
    security_practices: Optional[str] = None
    summary: Optional[str] = None


class MaintenanceData(BaseModel):
    commit_activity: Optional[str] = None
    issue_response_time: Optional[str] = None
    open_closed_ratio: Optional[str] = None
    bus_factor: Optional[str] = None
    deprecation_signals: Optional[str] = None
    summary: Optional[str] = None


class AlternativesData(BaseModel):
    competing_libraries: Optional[str] = None
    comparison_highlights: Optional[str] = None
    benchmarks: Optional[str] = None
    feature_gaps: Optional[str] = None
    summary: Optional[str] = None


class CommunityData(BaseModel):
    sentiment: Optional[str] = None
    migration_stories: Optional[str] = None
    common_complaints: Optional[str] = None
    notable_users: Optional[str] = None
    summary: Optional[str] = None


class ResearchResponse(BaseModel):
    package_name: str
    ecosystem: Optional[str] = None
    overview: Optional[Dict[str, Any]] = None
    security: Optional[Dict[str, Any]] = None
    maintenance: Optional[Dict[str, Any]] = None
    alternatives: Optional[Dict[str, Any]] = None
    community: Optional[Dict[str, Any]] = None
    sources: Optional[Dict[str, List[Source]]] = None
