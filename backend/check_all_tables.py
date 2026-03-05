from app.core.database import get_supabase_client
import json

sb = get_supabase_client()
tables = [
    'target_list_entries', 'call_list_entries', 'formulary_decision_entries',
    'idn_health_system_entries', 'event_invitation_entries',
    'digital_engagement_entries', 'high_value_prescriber_entries',
    'competitor_target_entries'
]
result = {}
for t in tables:
    try:
        resp = sb.table(t).select("*").limit(1).execute()
        result[t] = list(resp.data[0].keys()) if resp.data else ["EMPTY"]
    except Exception as e:
        result[t] = [f"ERROR: {e}"]

with open("table_columns.json", "w") as f:
    json.dump(result, f, indent=2)
print("Done - check table_columns.json")
