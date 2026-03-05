from app.graph.graph import chat_graph

state = {
    "question": "Add HCP101, Dr. Cross Test, Cardiology, North, Tier 1 to the target list",
    "chat_history": [],
    "data_context": "",
    "final_answer": ""
}
new_state = chat_graph.invoke(state)
print("ANSWER:", new_state.get('final_answer'))
