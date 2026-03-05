from app.graph.graph import chat_graph
from app.graph.state import ChatState

state: ChatState = {
    "question": "Can you please remove hcp001?",
    "chat_history": [],
    "data_context": "",
    "final_answer": ""
}
new_state = chat_graph.invoke(state)
print("FINAL ANSWER:", new_state.get('final_answer'))
