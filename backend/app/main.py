from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import google.generativeai as genai

from app.routes import router as api_router
from app.core.config import settings
from app.core.database import get_supabase_client

# Configure Gemini API
genai.configure(api_key=settings.GEMINI_API_KEY)

from app.graph.graph import chat_graph

# FastAPI Application Setup
app = FastAPI(title="Supabase FastAPI + Pydantic API + RAG Bot")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://127.0.0.1:5173",
        "http://localhost:3000",  # Alternative port
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request & Response Models
class ChatMessage(BaseModel):
    user: str
    assistant: str

class QueryRequest(BaseModel):
    question: str
    chat_history: Optional[List[ChatMessage]] = []

class QueryResponse(BaseModel):
    answer: str
    retrieved_count: Optional[int] = 0

# API Endpoints
@app.get("/")
def home():
    return {"message": "FastAPI + Supabase + Gemini Bot running"}

@app.post("/api/query", response_model=QueryResponse)
def ask_bot(request: QueryRequest):
    """Chatbot endpoint — calls LangGraph, fetches data, sends to Gemini."""
    try:
        # Convert Pydantic models to dicts for chat_history
        chat_history = [msg.dict() for msg in request.chat_history] if request.chat_history else []
        
        initial_state = {
            "question": request.question,
            "chat_history": chat_history,
            "data_context": "",
            "final_answer": ""
        }
        
        final_state = chat_graph.invoke(initial_state)
        
        return {
            "answer": final_state["final_answer"],
            "retrieved_count": 1  # always has data context
        }
    except Exception as e:
        print(f"Error in ask_bot: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include existing CRUD API routes
app.include_router(api_router, prefix="/api")

