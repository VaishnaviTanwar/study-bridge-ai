import os
import asyncio
# pyrefly: ignore [missing-import]
from fastapi import FastAPI, HTTPException
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
# pyrefly: ignore [missing-import]
from google.adk.runners import InMemoryRunner
from google.genai import types
from src.tools.db_tools import SESSIONS_DB
from src.agents.case_manager import root_agent

app = FastAPI(title="StudyBridge AI API", version="0.1.0")

# Enable CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Initialize ADK runner with root case manager agent
runner = InMemoryRunner(agent=root_agent)
runner.auto_create_session = True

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

class ChatRequest(BaseModel):
    user_id: str = "default_user"
    session_id: str = "default_session"
    message: str

class ChatResponse(BaseModel):
    response: str

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """FastAPI route to interact with the Case Manager agent."""
    try:
        response_text = ""
        user_content = types.Content(
            role="user",
            parts=[types.Part.from_text(text=request.message)]
        )
        async for event in runner.run_async(
            user_id=request.user_id,
            session_id=request.session_id,
            new_message=user_content
        ):
            print(f"[EVENT TYPE] {type(event)}")
            print(f"[EVENT OBJECT] {event}")
            if hasattr(event, "content"):
                print(f"[EVENT CONTENT] {event.content}")
            if hasattr(event, "actions"):
                print(f"[EVENT ACTIONS] {event.actions}")
            if hasattr(event, "parts"):
                print(f"[EVENT PARTS] {event.parts}")
            
            error_code = getattr(event, "error_code", None)
            error_message = getattr(event, "error_message", None)
            if (error_code and str(error_code).strip()) or (error_message and str(error_message).strip()):
                raise Exception(f"ADK Event Error: {error_code} - {error_message}")

            text = extract_text_from_event(event)
            print(f"[EXTRACTED TEXT] {repr(text)}")
            response_text += text
        
        return ChatResponse(response=response_text)
    except Exception as e:
        err_msg = str(e)
        if "429" in err_msg or "resource_exhausted" in err_msg.lower():
            return ChatResponse(response="Gemini API quota exceeded. Please try again in a few minutes.")
        raise HTTPException(status_code=500, detail=err_msg)

@app.get("/session/{session_id}")
async def get_session_state(session_id: str):
    """Retrieves the current state (profile, checklist, timeline) for the given session ID."""
    session = SESSIONS_DB.get(session_id, {})
    return {
        "profile": session.get("profile", {}),
        "profile_completed": session.get("profile_completed", False),
        "checklist": session.get("checklist", []),
        "timeline": session.get("timeline", [])
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for Cloud Run/Kubernetes liveness probes."""
    return {"status": "healthy"}

async def run_cli():
    """Interactive command-line interface for local debugging."""
    print("====================================================")
    print("Welcome to StudyBridge AI Case Manager (CLI Mode)!")
    print("Type your message below (or type 'quit' to exit).")
    print("====================================================")
    
    session_id = "cli_session_123"
    user_id = "cli_user_123"
    
    # Check for api key warning
    if not os.environ.get("GEMINI_API_KEY") and not os.environ.get("GOOGLE_API_KEY"):
        print("\n[WARNING] Neither GEMINI_API_KEY nor GOOGLE_API_KEY environment variable is set.")
        print("Ensure you export/set your API key before sending a query.")
    
    while True:
        try:
            user_input = await asyncio.to_thread(input, "\nYou: ")
            if user_input.strip().lower() in ["quit", "exit"]:
                print("Goodbye!")
                break
                
            if not user_input.strip():
                continue
                
            print("StudyBridge AI: ", end="", flush=True)
            user_content = types.Content(
                role="user",
                parts=[types.Part.from_text(text=user_input)]
            )
            async for event in runner.run_async(
                user_id=user_id,
                session_id=session_id,
                new_message=user_content
            ):
                text = extract_text_from_event(event)
                if text:
                    print(text, end="", flush=True)
            print()
        except KeyboardInterrupt:
            print("\nExiting CLI.")
            break
        except Exception as e:
            print(f"\n[Error] {e}")

if __name__ == "__main__":
    import sys
    # If run with 'cli' argument, start interactive terminal
    if len(sys.argv) > 1 and sys.argv[1] == "cli":
        asyncio.run(run_cli())
    else:
        # Run FastAPI app
        port = int(os.environ.get("PORT", 8080))
        # pyrefly: ignore [missing-import]
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=port)
