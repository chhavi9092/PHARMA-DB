from langgraph.graph import StateGraph, START, END
from app.graph.state import ChatState
from app.graph.nodes import retrieve_data_node, generate_answer_node

def build_graph():
    """Builds and compiles the state graph for the chatbot."""
    builder = StateGraph(ChatState)
    
    # Add nodes
    builder.add_node("retrieve_data", retrieve_data_node)
    builder.add_node("generate_answer", generate_answer_node)

    # Add edges
    builder.add_edge(START, "retrieve_data")
    builder.add_edge("retrieve_data", "generate_answer")
    builder.add_edge("generate_answer", END)

    return builder.compile()

# Export the compiled graph instance
chat_graph = build_graph()
