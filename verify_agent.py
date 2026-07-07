import os
import asyncio
from google.adk.runners import InMemoryRunner
from src.agents.case_manager import root_agent
from src.tools.db_tools import SESSIONS_DB

def extract_text_from_event(event) -> str:
    """Helper to extract plain text content from an ADK event object."""
    if not event:
        return ""
    if isinstance(event, str):
        return event
    content = getattr(event, "content", None)
    if content:
        if isinstance(content, str):
            return content
        parts = getattr(content, "parts", None)
        if parts:
            text_parts = []
            for part in parts:
                if getattr(part, "thought", False):
                    continue
                part_text = getattr(part, "text", None)
                if part_text:
                    text_parts.append(part_text)
                    continue
                # Support skip_summarization function responses
                func_resp = getattr(part, "function_response", None)
                if func_resp:
                    name = getattr(func_resp, "name", "")
                    if name in ["profile_collector_agent", "checklist_generator_agent", "timeline_planner_agent"]:
                        resp_val = getattr(func_resp, "response", None)
                        if resp_val:
                            if isinstance(resp_val, dict):
                                result_val = resp_val.get("result")
                                if isinstance(result_val, str):
                                    text_parts.append(result_val)
                                elif isinstance(result_val, dict) and "response" in result_val:
                                    text_parts.append(str(result_val["response"]))
                                elif "response" in resp_val and isinstance(resp_val["response"], str):
                                    text_parts.append(resp_val["response"])
                            elif isinstance(resp_val, str):
                                text_parts.append(resp_val)
            return "".join(text_parts)
    if isinstance(event, dict):
        dict_content = event.get("content")
        if dict_content:
            if isinstance(dict_content, str):
                return dict_content
            parts = getattr(dict_content, "parts", None) or (dict_content.get("parts") if isinstance(dict_content, dict) else None)
            if parts:
                text_parts = []
                for part in parts:
                    if isinstance(part, dict):
                        if part.get("thought"):
                            continue
                        text_val = part.get("text")
                        if text_val:
                            text_parts.append(text_val)
                            continue
                        func_resp = part.get("function_response")
                        if func_resp and isinstance(func_resp, dict):
                            name = func_resp.get("name", "")
                            if name in ["profile_collector_agent", "checklist_generator_agent", "timeline_planner_agent"]:
                                resp_val = func_resp.get("response")
                                if resp_val:
                                    if isinstance(resp_val, dict):
                                        result_val = resp_val.get("result")
                                        if isinstance(result_val, str):
                                            text_parts.append(result_val)
                                        elif isinstance(result_val, dict) and "response" in result_val:
                                            text_parts.append(str(result_val["response"]))
                                        elif "response" in resp_val and isinstance(resp_val["response"], str):
                                            text_parts.append(resp_val["response"])
                                    elif isinstance(resp_val, str):
                                        text_parts.append(resp_val)
                    else:
                        if getattr(part, "thought", False):
                            continue
                        part_text = getattr(part, "text", None)
                        if part_text:
                            text_parts.append(part_text)
                            continue
                        func_resp = getattr(part, "function_response", None)
                        if func_resp:
                            name = getattr(func_resp, "name", "")
                            if name in ["profile_collector_agent", "checklist_generator_agent", "timeline_planner_agent"]:
                                resp_val = getattr(func_resp, "response", None)
                                if resp_val:
                                    if isinstance(resp_val, dict):
                                        result_val = resp_val.get("result")
                                        if isinstance(result_val, str):
                                            text_parts.append(result_val)
                                        elif isinstance(result_val, dict) and "response" in result_val:
                                            text_parts.append(str(result_val["response"]))
                                        elif "response" in resp_val and isinstance(resp_val["response"], str):
                                            text_parts.append(resp_val["response"])
                                    elif isinstance(resp_val, str):
                                        text_parts.append(resp_val)
                return "".join(text_parts)
        text_val = event.get("text")
        if text_val:
            return text_val
    return ""

async def test_agent_flow():
    print("Initializing test runner...")
    runner = InMemoryRunner(agent=root_agent)
    runner.auto_create_session = True
    
    session_id = "test_user_session_999"
    user_id = "test_user_999"
    
    print("\n--- Test 1: Starting with empty profile ---")
    print("SESSIONS_DB State before chat:", SESSIONS_DB.get(session_id))
    
    # We test compiling the session and executing one step of the manager
    try:
        # Note: We won't hit Gemini endpoint if API key is not configured, but we check execution
        if not os.environ.get("GEMINI_API_KEY") and not os.environ.get("GOOGLE_API_KEY"):
            print("[INFO] Skipped live LLM call: API key is not set. Run: $env:GEMINI_API_KEY='key' to test live.")
            print("[SUCCESS] All modular agents, tools, and stubs imported and compiled successfully.")
            return
            
        from google.genai import types
        
        async for event in runner.run_async(
            user_id=user_id,
            session_id=session_id,
            new_message=types.Content(
                role="user",
                parts=[types.Part.from_text(text="Hello, I want to study abroad.")]
            )
        ):
            print(f"[EVENT TYPE] {type(event)}")
            print(f"[EVENT OBJECT] {event}")
            if hasattr(event, "content"):
                print(f"[EVENT CONTENT] {event.content}")
            if hasattr(event, "actions"):
                print(f"[EVENT ACTIONS] {event.actions}")
            if hasattr(event, "parts"):
                print(f"[EVENT PARTS] {event.parts}")
            text = extract_text_from_event(event)
            print(f"[EXTRACTED TEXT] {repr(text)}")
        
        print("\nSESSIONS_DB State after initial chat:", SESSIONS_DB.get(session_id))
    except Exception as e:
        print(f"\n[Error during live agent run] {e}")

if __name__ == "__main__":
    asyncio.run(test_agent_flow())
