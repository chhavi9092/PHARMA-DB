from typing import TypedDict, List, Dict

class ChatState(TypedDict):
    """The state dictionary for our LangGraph chatbot."""
    question: str
    chat_history: List[Dict[str, str]]
    data_context: str
    final_answer: str
