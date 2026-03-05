from app.core.database import get_supabase_client
sb = get_supabase_client()
resp = sb.table("subdomains").select("*").execute()
print("Subdomains:", getattr(resp, 'data', resp))
resp2 = sb.table("target_list_entries").select("*").execute()
print("Entries:", getattr(resp2, 'data', resp2))
