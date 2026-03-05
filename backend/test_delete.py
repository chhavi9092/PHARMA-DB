from app.core.database import get_supabase_client
sb = get_supabase_client()
try:
    resp = sb.table("target_list_entries").delete().eq("hcp_id", "hcp001").execute()
    print("Delete Response:", resp, getattr(resp, 'data', None))
except Exception as e:
    print("Error:", e)
