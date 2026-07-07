from google.adk.tools import FunctionTool
from pydantic import BaseModel, Field
from typing import Optional, List

class tool(FunctionTool):
    """Custom tool decorator class to wrap functions as FunctionTools
    while maintaining direct callability in Python code for compatibility with ADK 2.3.0.
    """
    def __init__(self, func):
        super().__init__(func=func)
        
    def __call__(self, *args, **kwargs):
        return self.func(*args, **kwargs)


# Pydantic model for validating the complete student profile
class StudentProfile(BaseModel):
    full_name: str = Field(..., description="The student's full name.")
    home_country: str = Field(..., description="The student's home country / country of citizenship.")
    destination_country: str = Field(..., description="The target destination country for studying abroad.")
    university: str = Field(..., description="The target university name.")
    degree: str = Field(..., description="The target degree and field of study (e.g. Masters in Computer Science, Bachelors in Finance).")
    intake_month: str = Field(..., description="The target intake month and year (e.g., September 2026).")
    expected_departure_month: str = Field(..., description="The expected departure month and year (e.g., August 2026).")

class ChecklistItem(BaseModel):
    title: str = Field(..., description="The title of the checklist item.")
    description: str = Field(..., description="Detailed description and instructions for this item.")
    status: str = Field(default="Pending", description="Status: Pending, In Progress, or Completed.")
    priority: str = Field(..., description="Priority level: High, Medium, or Low.")
    required_before: Optional[str] = Field(None, description="Optional preceding event or milestone this is required for (e.g. Visa application).")

class TimelineMilestone(BaseModel):
    title: str = Field(..., description="The title of the timeline milestone.")
    description: str = Field(..., description="Details and instructions for this milestone.")
    recommended_month: str = Field(..., description="The recommended month/year or relative timeline period.")
    priority: str = Field(..., description="Priority: High, Medium, or Low.")
    completed: bool = Field(default=False, description="Completion status (default: False).")

# In-memory database representing session states
# Structure: { session_id: { "profile": {...}, "profile_completed": bool, "checklist": [...], "timeline": [...] } }
SESSIONS_DB = {}

@tool
def get_profile(session_id: str) -> dict:
    """Retrieves the student's profile for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        
    Returns:
        A dictionary containing the profile details (e.g., GPA, budget, country).
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    return session.get("profile", {})

@tool
def save_profile(session_id: str, profile_data: dict) -> dict:
    """Saves or updates individual fields in the student's profile for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        profile_data: A dictionary containing the profile updates.
        
    Returns:
        The updated profile dictionary.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    profile = session.setdefault("profile", {})
    profile.update(profile_data)
    return profile

@tool
def submit_completed_profile(session_id: str, profile: StudentProfile) -> dict:
    """Submits the fully completed and validated student profile.
    Only call this when ALL 7 required fields (full_name, home_country, destination_country,
    university, degree, intake_month, expected_departure_month) are successfully collected and valid.
    
    Args:
        session_id: The unique identifier for the user session.
        profile: The completed StudentProfile model object.
        
    Returns:
        A dictionary indicating success and containing the saved profile.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    session["profile"] = profile.model_dump()
    session["profile_completed"] = True
    return {"status": "success", "profile": session["profile"]}

@tool
def is_profile_completed(session_id: str) -> bool:
    """Checks if the student's profile has been fully completed and submitted.
    
    Args:
        session_id: The unique identifier for the user session.
        
    Returns:
        True if the profile is completed and submitted, False otherwise.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    return session.get("profile_completed", False)

@tool
def get_checklist(session_id: str) -> list:
    """Retrieves the personalized study abroad checklist for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        
    Returns:
        A list of checklist items.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    return session.get("checklist", [])

@tool
def save_checklist(session_id: str, checklist: List[ChecklistItem]) -> list:
    """Saves the personalized checklist for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        checklist: A list of ChecklistItem objects to add to the checklist.
        
    Returns:
        The updated checklist list.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    session["checklist"] = [item.model_dump() for item in checklist]
    return session["checklist"]


@tool
def get_timeline(session_id: str) -> list:
    """Retrieves the study abroad timeline for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        
    Returns:
        A list representing the timeline milestones.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    return session.get("timeline", [])

@tool
def save_timeline(session_id: str, timeline: List[TimelineMilestone]) -> list:
    """Saves the study abroad timeline for the given session ID.
    
    Args:
        session_id: The unique identifier for the user session.
        timeline: A list of TimelineMilestone objects to add to the timeline.
        
    Returns:
        The updated timeline list.
    """
    session = SESSIONS_DB.setdefault(session_id, {})
    session["timeline"] = [item.model_dump() for item in timeline]
    return session["timeline"]

