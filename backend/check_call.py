from app.core.database import get_supabase_client
sb = get_supabase_client()
resp = sb.table("call_list_entries").select("*").limit(3).execute()
print("Call list data:", resp.data)
if resp.data:
    print("Actual columns:", list(resp.data[0].keys()))
