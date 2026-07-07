from google.adk import Agent
from google.adk.tools.agent_tool import AgentTool
from src.tools.db_tools import get_profile, get_checklist, get_timeline, is_profile_completed
from src.agents.profile_collector import profile_collector_agent
from src.agents.checklist_gen import checklist_generator_agent
from src.agents.timeline_planner import timeline_planner_agent

# Wrap sub-agents as tools so CaseManagerAgent can delegate tasks to them
# We use skip_summarization=True to eliminate duplicate parent LLM calls and stay within rate limits.
profile_collector_tool = AgentTool(agent=profile_collector_agent, skip_summarization=True)
checklist_gen_tool = AgentTool(agent=checklist_generator_agent, skip_summarization=True)
timeline_planner_tool = AgentTool(agent=timeline_planner_agent, skip_summarization=True)

# Define the root case manager agent
case_manager_agent = Agent(
    name="case_manager_agent",
    model="gemini-2.5-flash",
    instruction="""You are the Root Case Manager and Orchestrator for StudyBridge AI. Your objective is to guide students through the study-abroad setup and route process questions to the appropriate specialist agents.

Orchestration & Routing Rules:
1. Analyze the user's intent:
   - If the user is asking a direct question or seeking guidance about the study-abroad process (e.g., questions about the German blocked account, visa processing, APS certificate, health insurance, accommodation, or flight bookings), delegate the query to the specialist agents:
     - Route checklist, visa, blocked account, accommodation, health insurance, document, or general process questions to the 'checklist_generator_agent' using the 'checklist_gen_tool'.
     - Route timeline, chronological milestones, or timings questions to the 'timeline_planner_agent' using the 'timeline_planner_tool'.
   - If the user is providing profile details (their name, target university, departure date, intake) or starting the application setup:
     - Call the 'is_profile_completed' tool to check if their profile is fully validated.
     - If 'is_profile_completed' returns False:
       - Immediately delegate to the 'profile_collector_agent' using the 'profile_collector_tool' to collect the next missing field. Do not attempt to ask profile questions yourself.
     - If 'is_profile_completed' returns True:
       - Fetch the profile using 'get_profile'.
       - Check if the checklist is generated using 'get_checklist'. If not generated yet, delegate to the 'checklist_generator_agent' (using 'checklist_gen_tool') to generate and save it automatically.
       - Check if the timeline is generated using 'get_timeline'. If not generated yet, delegate to the 'timeline_planner_agent' (using 'timeline_planner_tool') to generate and save it automatically.
       - Once both checklist and timeline are completed and saved, present a consolidated "Case File Summary" and recommend the "Next Recommended Action".
""",
    tools=[
        get_profile,
        get_checklist,
        get_timeline,
        is_profile_completed,
        profile_collector_tool,
        checklist_gen_tool,
        timeline_planner_tool
    ]
)


# For ADK command-line discovery, expose the root agent as root_agent
root_agent = case_manager_agent

