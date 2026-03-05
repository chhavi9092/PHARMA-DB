import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv(".env")
# get api key from somewhere, or assume it's set
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

def delete_record_tool(hcp_id: str) -> str:
    """Deletes a record from all entry tables matching the given hcp_id."""
    print(f"--- TOOL WAS CALLED with hcp_id={hcp_id} ---")
    return f"Successfully deleted record with hcp_id {hcp_id}."

model = genai.GenerativeModel(
    "gemini-2.5-flash",
    tools=[delete_record_tool]
)

chat = model.start_chat(enable_automatic_function_calling=True)
response = chat.send_message("Please remove hcp001 from the database.")
print("Final Answer:", response.text)
