import google.generativeai as genai
from app.core.database import get_supabase_client
from app.core.config import settings
from .state import ChatState

ENTRY_TABLES = {
    'target_list_entries': 'Target Lists',
    'call_list_entries': 'Call Lists',
    'formulary_decision_entries': 'Formulary Decision-Maker Lists',
    'idn_health_system_entries': 'IDN/Health System Lists',
    'event_invitation_entries': 'Event Invitation Lists',
    'digital_engagement_entries': 'Digital Engagement Lists',
    'high_value_prescriber_entries': 'High-Value Prescriber Lists',
    'competitor_target_entries': 'Competitor Target Lists',
}

def delete_record_tool(hcp_id: str) -> str:
    """Deletes a record from all pharmaceutical entry tables that match the given hcp_id. 
    Use this explicitly when the user asks to remove, delete, or drop an HCP or record."""
    sb = get_supabase_client()
    deleted_tables = []
    
    # Try to find the HCP name first for better logging
    hcp_name = "Unknown"
    try:
        # Check target_list_entries as a likely source of the name
        name_resp = sb.table('target_list_entries').select('hcp_name').eq('hcp_id', hcp_id).limit(1).execute()
        if name_resp.data:
            hcp_name = name_resp.data[0].get('hcp_name', 'Unknown')
    except:
        pass

    for table in ENTRY_TABLES.keys():
        try:
            resp = sb.table(table).delete().eq('hcp_id', hcp_id).execute()
            if hasattr(resp, 'data') and resp.data:
                deleted_tables.append(table)
                # The deleted record is returned by Supabase
                entry_data = resp.data[0]
                
                # Log to the dedicated deletion audit table if it exists
                try:
                    # Note: 'entry_id' is required by the table but we have it in entry_data
                    log_payload = {
                        'table_name': table,
                        'entry_data': entry_data
                    }
                    if entry_data and 'entry_id' in entry_data:
                        log_payload['entry_id'] = entry_data['entry_id']
                    
                    sb.table('deleted_entries_log').insert(log_payload).execute()
                except Exception as log_err:
                    print(f"Audit log issue for {table}: {log_err}")
        except Exception as e:
            print(f"Error deleting from {table}: {e}")
            
    if deleted_tables:
        # Find request_id
        try:
            ver_resp = sb.table('list_versions').select('version_id, request_id').order('version_id', desc=True).limit(1).execute()
            version_id = ver_resp.data[0]['version_id'] if ver_resp.data else None
            request_id = ver_resp.data[0]['request_id'] if ver_resp.data else None
        except:
            version_id, request_id = None, None

        # Log to work attribution
        try:
            log_data = {
                'worker_name': 'Bot Assistant',
                'activity_description': f"Deleted HCP {hcp_id} ({hcp_name}) from {len(deleted_tables)} lists",
                'decisions_made': f"Removed from tables: {', '.join(deleted_tables)}"
            }
            if version_id: log_data['version_id'] = version_id
            if request_id: log_data['request_id'] = request_id
            sb.table('work_logs').insert(log_data).execute()
        except Exception as wl_err:
            print(f"Work log error: {wl_err}")
        return f"Successfully deleted record with hcp_id '{hcp_id}' ({hcp_name}) from {len(deleted_tables)} table(s)."
    else:
        return f"No record found with hcp_id '{hcp_id}' in any table. Nothing was deleted."


# List name → table name mapping (human-readable to DB table)
LIST_NAME_TO_TABLE = {
    'target list': 'target_list_entries',
    'target lists': 'target_list_entries',
    'call list': 'call_list_entries',
    'call lists': 'call_list_entries',
    'formulary': 'formulary_decision_entries',
    'formulary decision': 'formulary_decision_entries',
    'formulary decision-maker': 'formulary_decision_entries',
    'formulary decision maker': 'formulary_decision_entries',
    'idn': 'idn_health_system_entries',
    'idn health system': 'idn_health_system_entries',
    'health system': 'idn_health_system_entries',
    'event invitation': 'event_invitation_entries',
    'event': 'event_invitation_entries',
    'digital engagement': 'digital_engagement_entries',
    'digital': 'digital_engagement_entries',
    'high value prescriber': 'high_value_prescriber_entries',
    'high-value prescriber': 'high_value_prescriber_entries',
    'prescriber': 'high_value_prescriber_entries',
    'competitor target': 'competitor_target_entries',
    'competitor': 'competitor_target_entries',
}


# Domain groupings — tables that share HCP context get cross-added
DOMAIN_GROUPS = {
    'customer_hcp': ['target_list_entries', 'call_list_entries'],
    'account':      ['formulary_decision_entries', 'idn_health_system_entries'],
    'marketing':    ['event_invitation_entries', 'digital_engagement_entries'],
    'analytics':    ['high_value_prescriber_entries', 'competitor_target_entries'],
}

def _get_domain_group(table: str):
    for group_tables in DOMAIN_GROUPS.values():
        if table in group_tables:
            return group_tables
    return [table]


def _build_record(table: str, version_id: int, hcp_id: str, hcp_name: str,
                  specialty: str, territory: str, tier: str, call_date: str,
                  sales_rep: str, status: str, organization: str,
                  contact_id: str, contact_name: str, email: str,
                  influence_level: str, event_name: str, event_date: str,
                  invitee_id: str, invitee_name: str, prescriber_id: str,
                  prescriber_name: str, annual_prescriptions: str,
                  importance: str, competitor_product: str,
                  conversion_potential: str, assigned_rep: str) -> dict:
    """Build the insert record dict for a given table."""
    from datetime import date
    today = date.today().isoformat()

    record: dict = {'version_id': version_id}

    if table == 'target_list_entries':
        # Real cols: entry_id, version_id, hcp_id, hcp_name, specialty, territory, tier
        record.update({'hcp_id': hcp_id, 'hcp_name': hcp_name or None,
                       'specialty': specialty or None, 'territory': territory or None,
                       'tier': tier or None})

    elif table == 'call_list_entries':
        # Real cols: entry_id, version_id, hcp_id, hcp_name, call_list_type
        record.update({'hcp_id': hcp_id, 'hcp_name': hcp_name or None,
                       'call_list_type': status or 'Regular'})

    elif table == 'formulary_decision_entries':
        # Real cols: entry_id, version_id, center_id, designation, engagement, influence_level
        record.update({'center_id': contact_id or hcp_id,
                       'designation': contact_name or hcp_name or None,
                       'engagement': organization or None,
                       'influence_level': influence_level or None})

    elif table == 'idn_health_system_entries':
        # Real cols: entry_id, version_id, system_id, system_name, contact_name, contact_email, importance, created_at
        record.update({'system_id': hcp_id,
                       'system_name': organization or hcp_name or None,
                       'contact_name': contact_name or hcp_name or None,
                       'contact_email': email or None,
                       'importance': importance or None})

    elif table == 'event_invitation_entries':
        # Real cols: entry_id, version_id, event_name, event_date, event_venue, hcp_id
        record.update({'event_name': event_name or 'General Event',
                       'event_date': event_date if event_date else today,
                       'event_venue': organization or None,
                       'hcp_id': hcp_id})

    elif table == 'digital_engagement_entries':
        # Real cols: entry_id, version_id, contact_id, email, specialty, opt_in
        record.update({'contact_id': contact_id or hcp_id,
                       'email': email or None,
                       'specialty': specialty or None,
                       'opt_in': True})

    elif table == 'high_value_prescriber_entries':
        # Real cols: entry_id, version_id, hcp_id, hcp_name, specialty, territory, total_prescriptions, revenue, value_tier, created_at
        record.update({'hcp_id': hcp_id, 'hcp_name': hcp_name or None,
                       'specialty': specialty or None, 'territory': territory or None,
                       'total_prescriptions': int(annual_prescriptions) if annual_prescriptions.isdigit() else None,
                       'value_tier': importance or tier or None})

    elif table == 'competitor_target_entries':
        # Real cols: entry_id, version_id, hcp_id, competitor_prod, conversion_potential, assigned_rep
        record.update({'hcp_id': hcp_id,
                       'competitor_prod': competitor_product or None,
                       'conversion_potential': conversion_potential or None,
                       'assigned_rep': assigned_rep or None})

    # Remove None/empty values
    return {k: v for k, v in record.items() if v is not None and v != ''}


def add_record_tool(
    list_name: str,
    hcp_id: str,
    hcp_name: str = "",
    specialty: str = "",
    territory: str = "",
    tier: str = "",
    call_date: str = "",
    sales_rep: str = "",
    status: str = "",
    organization: str = "",
    contact_id: str = "",
    contact_name: str = "",
    email: str = "",
    influence_level: str = "",
    event_name: str = "",
    event_date: str = "",
    invitee_id: str = "",
    invitee_name: str = "",
    prescriber_id: str = "",
    prescriber_name: str = "",
    annual_prescriptions: str = "",
    importance: str = "",
    competitor_product: str = "",
    conversion_potential: str = "",
    assigned_rep: str = ""
) -> str:
    """Adds a new record to a pharmaceutical list AND all connected lists in the same domain.
    NOTE: Adding to any list automatically adds the HCP to ALL connected lists in the same domain.
    """
    sb = get_supabase_client()
    key = list_name.strip().lower()
    primary_table = LIST_NAME_TO_TABLE.get(key)
    if not primary_table:
        for k, v in LIST_NAME_TO_TABLE.items():
            if k in key or key in k:
                primary_table = v
                break
    if not primary_table:
        return f"I don't recognise the list '{list_name}'."

    try:
        ver_resp = sb.table('list_versions').select('version_id, request_id').order('version_id', desc=True).limit(1).execute()
        version_id = ver_resp.data[0]['version_id'] if ver_resp.data else None
        request_id = ver_resp.data[0]['request_id'] if ver_resp.data else None
        if not version_id: return "No version found."
    except Exception as e: return f"Error: {e}"

    sibling_tables = _get_domain_group(primary_table)
    results = []
    kwargs = dict(
        hcp_id=hcp_id, hcp_name=hcp_name, specialty=specialty,
        territory=territory, tier=tier, call_date=call_date,
        sales_rep=sales_rep, status=status, organization=organization,
        contact_id=contact_id, contact_name=contact_name, email=email,
        influence_level=influence_level, event_name=event_name,
        event_date=event_date, invitee_id=invitee_id, invitee_name=invitee_name,
        prescriber_id=prescriber_id, prescriber_name=prescriber_name,
        annual_prescriptions=annual_prescriptions, importance=importance,
        competitor_product=competitor_product,
        conversion_potential=conversion_potential, assigned_rep=assigned_rep
    )

    for table in sibling_tables:
        try:
            record = _build_record(table, version_id, **kwargs)
            resp = sb.table(table).insert(record).execute()
            if resp.data: 
                results.append(f"✅ {ENTRY_TABLES.get(table, table)}")
                # Filter out empty string values for cleaner UI logging
                filtered_kwargs = {k: v for k, v in kwargs.items() if v != ""}
                log_data = {
                    'activity_description': f"Added entry {hcp_id} to {ENTRY_TABLES.get(table, table)}",
                    'decisions_made': f"Attributes: {filtered_kwargs}"
                }
                if version_id: log_data['version_id'] = version_id
                if request_id: log_data['request_id'] = request_id
                
                try:
                    sb.table('work_logs').insert(log_data).execute()
                except: pass
        except Exception as e: results.append(f"❌ {ENTRY_TABLES.get(table, table)}: {e}")

    return f"Added '{hcp_name or hcp_id}' to connected lists:\n" + "\n".join(results)


def update_record_tool(
    list_name: str,
    hcp_id: str,
    hcp_name: str = "",
    specialty: str = "",
    territory: str = "",
    tier: str = "",
    status: str = "",
    organization: str = "",
    email: str = "",
    influence_level: str = "",
    competitor_product: str = "",
    conversion_potential: str = "",
    assigned_rep: str = ""
) -> str:
    """Updates an existing record in a pharmaceutical list. 
    Use this when the user says 'update', 'change', or 'set' a field for an HCP.
    Provide the list_name and hcp_id, plus any fields to be changed.
    """
    sb = get_supabase_client()
    key = list_name.strip().lower()
    table = LIST_NAME_TO_TABLE.get(key)
    if not table:
        return f"I don't recognise the list '{list_name}'."

    # Build update payload (only non-empty fields)
    update_data = {}
    if hcp_name: update_data['hcp_name'] = hcp_name
    if specialty: update_data['specialty'] = specialty
    if territory: update_data['territory'] = territory
    
    # Table specific mappings
    if table == 'target_list_entries':
        if tier: update_data['tier'] = tier
    elif table == 'call_list_entries':
        if status: update_data['call_list_type'] = status
    elif table == 'formulary_decision_entries':
        if organization: update_data['engagement'] = organization
        if influence_level: update_data['influence_level'] = influence_level
    elif table == 'idn_health_system_entries':
        if organization: update_data['system_name'] = organization
        if email: update_data['contact_email'] = email
        if tier: update_data['importance'] = tier
    elif table == 'digital_engagement_entries':
        if email: update_data['email'] = email
    elif table == 'high_value_prescriber_entries':
        if tier: update_data['value_tier'] = tier
    elif table == 'competitor_target_entries':
        if competitor_product: update_data['competitor_prod'] = competitor_product
        if conversion_potential: update_data['conversion_potential'] = conversion_potential
        if assigned_rep: update_data['assigned_rep'] = assigned_rep

    if not update_data:
        return "No information provided to update."

    try:
        resp = sb.table(table).update(update_data).eq('hcp_id', hcp_id).execute()
        if resp.data:
            # Try to get request_id
            try:
                ver_resp = sb.table('list_versions').select('version_id, request_id').order('version_id', desc=True).limit(1).execute()
                version_id = ver_resp.data[0]['version_id'] if ver_resp.data else None
                request_id = ver_resp.data[0]['request_id'] if ver_resp.data else None
            except:
                version_id, request_id = None, None

            # Log the activity
            log_data = {
                'activity_description': f"Updated {hcp_id} in {ENTRY_TABLES.get(table, table)}",
                'decisions_made': f"Changes: {update_data}"
            }
            if version_id: log_data['version_id'] = version_id
            if request_id: log_data['request_id'] = request_id

            try:
                sb.table('work_logs').insert(log_data).execute()
            except: pass
            return f"Successfully updated {hcp_id} in {ENTRY_TABLES.get(table, table)}."
        else:
            return f"Record with hcp_id '{hcp_id}' not found in {ENTRY_TABLES.get(table, table)}."
    except Exception as e:
        return f"Error during update: {e}"



# Configure Gemini API (kept for any legacy use)
genai.configure(api_key=settings.GEMINI_API_KEY)

# LangChain-based LLM with gemma-3-27b-it
import os
from langchain_google_genai import ChatGoogleGenerativeAI

def get_llm():
    return ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        temperature=0.7,
        google_api_key=settings.GEMINI_API_KEY
    )



def retrieve_data_node(state: ChatState) -> ChatState:
    """Node: Fetch all data from the database to use as context."""
    sb = get_supabase_client()
    context_parts = []

    # ── Active entries ────────────────────────────────────────────────────────
    for table, label in ENTRY_TABLES.items():
        try:
            resp = sb.table(table).select('*').limit(50).execute()
            rows = resp.data or []
            if not rows:
                continue

            formatted_rows = []
            for row in rows:
                parts = [f"{k}: {v}" for k, v in row.items()
                         if v is not None and k not in ('entry_id', 'version_id', 'created_at')]
                formatted_rows.append(", ".join(parts))

            context_parts.append(
                f"=== {label} — ACTIVE ({len(rows)} entries) ===\n" +
                "\n".join(formatted_rows)
            )
        except Exception as e:
            print(f"Error fetching {table}: {e}")

    # ── Deletion audit log ────────────────────────────────────────────────────
    try:
        resp = sb.table('deleted_entries_log').select('*').order('deleted_at', desc=True).limit(100).execute()
        deleted_rows = resp.data or []
        if deleted_rows:
            formatted_deleted = []
            for row in deleted_rows:
                table_label = ENTRY_TABLES.get(row.get('table_name', ''), row.get('table_name', 'Unknown List'))
                deleted_at  = row.get('deleted_at', 'unknown time')
                entry_data_raw = row.get('entry_data', {})
                # Handle cases where entry_data is a JSON string
                if isinstance(entry_data_raw, str):
                    try:
                        import json
                        entry_data = json.loads(entry_data_raw)
                    except:
                        entry_data = {'raw_data': entry_data_raw}
                else:
                    entry_data = entry_data_raw
                
                h_id = entry_data.get('hcp_id', 'unknown')
                h_name = entry_data.get('hcp_name', 'Unknown HCP')
                
                entry_summary = ", ".join(
                    f"{k}: {v}" for k, v in entry_data.items()
                    if v is not None and k not in ('entry_id', 'version_id', 'hcp_id', 'hcp_name')
                )
                formatted_deleted.append(
                    f"[DELETED on {deleted_at}] HCP {h_id} ({h_name}) from '{table_label}': {entry_summary}"
                )
            context_parts.append(
                f"=== DELETION HISTORY ({len(deleted_rows)} records) ===\n" +
                "\n".join(formatted_deleted)
            )
    except Exception as e:
        print(f"Error fetching deleted_entries_log: {e}")

    # ── Request Context (who asked, when, why) ────────────────────────────────
    try:
        resp = sb.table('list_requests').select('*, subdomains(subdomain_name)').order('created_at', desc=True).limit(50).execute()
        requests = resp.data or []
        if requests:
            formatted_requests = []
            for r in requests:
                sub = r.get('subdomains', {}) or {}
                formatted_requests.append(
                    f"List Request #{r.get('request_id')}: "
                    f"requester={r.get('requester_name')}, "
                    f"subdomain={sub.get('subdomain_name', 'unknown')}, "
                    f"purpose={r.get('request_purpose')}, "
                    f"status={r.get('status')}, "
                    f"assigned_to={r.get('assigned_to')}, "
                    f"created_at={r.get('created_at')}"
                )
            context_parts.append(
                f"=== REQUEST CONTEXT ({len(requests)} list requests) ===\n" +
                "\n".join(formatted_requests)
            )
    except Exception as e:
        print(f"Error fetching list_requests: {e}")

    # ── Evolution History (versions + rationale) ──────────────────────────────
    try:
        resp = sb.table('list_versions').select('*, list_requests(requester_name, request_purpose, subdomains(subdomain_name))').order('version_id', desc=True).limit(100).execute()
        versions = resp.data or []
        if versions:
            formatted_versions = []
            for v in versions:
                lr = v.get('list_requests', {}) or {}
                sub = lr.get('subdomains', {}) or {}
                formatted_versions.append(
                    f"Version {v.get('version_number')} of Request #{v.get('request_id')} "
                    f"[{sub.get('subdomain_name', '?')}]: "
                    f"change_type={v.get('change_type')}, "
                    f"rationale={v.get('change_rationale')}, "
                    f"created_by={v.get('created_by')}, "
                    f"is_current={v.get('is_current')}, "
                    f"created_at={v.get('created_at')}"
                )
            context_parts.append(
                f"=== EVOLUTION HISTORY ({len(versions)} versions) ===\n" +
                "\n".join(formatted_versions)
            )
    except Exception as e:
        print(f"Error fetching list_versions: {e}")

    # ── Work Attribution (who worked on what) ─────────────────────────────────
    try:
        resp = sb.table('work_logs').select('*').order('activity_date', desc=True).limit(100).execute()
        logs = resp.data or []
        if logs:
            formatted_logs = []
            for l in logs:
                formatted_logs.append(
                    f"Work Log: worker={l.get('worker_name')}, "
                    f"request_id={l.get('request_id')}, "
                    f"version_id={l.get('version_id')}, "
                    f"activity={l.get('activity_description')}, "
                    f"decisions={l.get('decisions_made')}, "
                    f"date={l.get('activity_date')}"
                )
            context_parts.append(
                f"=== WORK ATTRIBUTION ({len(logs)} log entries) ===\n" +
                "\n".join(formatted_logs)
            )
    except Exception as e:
        print(f"Error fetching work_logs: {e}")

    state["data_context"] = "\n\n".join(context_parts) if context_parts else "No data available."
    return state


def generate_answer_node(state: ChatState) -> ChatState:
    """Node: Generate answer using Gemini and the data context."""
    history_text = ""
    if state.get("chat_history"):
        recent = state.get("chat_history")[-3:]
        history_text = "=== CONVERSATION HISTORY ===\n" + "\n".join(
            f"User: {msg.get('user', '')}\nAssistant: {msg.get('assistant', '')}"
            for msg in recent
        ) + "\n\n"

    system_prompt = """You are a pharmaceutical data assistant with full access to a pharmaceutical list management system. You can:

QUERY DATA across FIVE areas:
1. REQUEST CONTEXT — who requested a list, when, why, and for what purpose
2. EVOLUTION HISTORY — how lists changed over time, version numbers, rationale
3. CURRENT STATE — what entries are currently active in each list
4. WORK ATTRIBUTION — who worked on what, when, and what decisions they made
5. DELETION HISTORY — what entries were removed and when

CRITICAL INSTRUCTIONS:
- Whenever you DELETE or UPDATE a record, acknowledge it.
- If a user asks about an HCP that is NOT in the current lists, ALWAYS check the CONVERSATION HISTORY and DELETION HISTORY below.
- If you just deleted someone in the current conversation, you must explain that they were removed, rather than saying you find no information.
- Use the HCP ID (e.g., HCP001) to cross-reference entries between lists.
- Be concise but thorough. Show dates and version numbers when available.

TAKE ACTIONS on data:
6. DELETE a record — if the user says "remove", "delete", or "drop", call delete_record_tool with the hcp_id.
7. ADD a record — if the user says "add", "insert", or "create", call add_record_tool IMMEDIATELY. 
   - Fill in as many fields as you can from the user's message.
   - For missing fields (like Call Date, Sales Rep, or Territory), do NOT ask for them. Just leave them empty or use today's date.
   - Priority/Status: If they mention "Priority", pass it to the 'status' or 'tier' field.
   - The goal is to COMPLETE the action in one go without a back-and-forth.
8. UPDATE a record — if the user says "update", "change", "set", or "edit", call update_record_tool IMMEDIATELY.
   - Provide the list name, hcp_id, and updated fields.

RULES:
1. Answer questions based ONLY on the data provided below.
2. When asked about a person or entry, search BOTH active entries AND DELETION HISTORY.
3. If an entry is in DELETION HISTORY, report all their details AND the removal date/time.
4. When asked about a list's history, use EVOLUTION HISTORY and REQUEST CONTEXT together.
5. When asked "who worked on X", use WORK ATTRIBUTION logs.
6. Be conversational and concise (2-4 sentences).
7. Execute tools IMMEDIATELY when the intent is clear — do not ask for confirmation or more details unless the hcp_id or list name is missing entirely.
8. If the data doesn't contain the answer, say so clearly — do not guess."""

    user_prompt = f"{history_text}=== AVAILABLE DATA ===\n{state.get('data_context', '')}\n\n=== CURRENT QUESTION ===\n{state['question']}\n\nAnswer the question based on the data above."

    full_prompt = f"{system_prompt}\n\n{user_prompt}"

    try:
        from langchain_core.messages import HumanMessage, SystemMessage
        llm = get_llm()
        llm_with_tools = llm.bind_tools([delete_record_tool, add_record_tool, update_record_tool])
        messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt),
        ]
        response = llm_with_tools.invoke(messages)
        
        # Handle tool calls
        if hasattr(response, 'tool_calls') and response.tool_calls:
            tool_outputs = []
            for tc in response.tool_calls:
                t_name = tc['name']
                t_args = tc['args']
                print(f"[DEBUG] Executing tool: {t_name} with args: {t_args}")
                
                if t_name == "delete_record_tool":
                    tool_outputs.append(delete_record_tool(**t_args))
                elif t_name == "add_record_tool":
                    tool_outputs.append(add_record_tool(**t_args))
                elif t_name == "update_record_tool":
                    tool_outputs.append(update_record_tool(**t_args))
            
            state["final_answer"] = "\n".join(tool_outputs)
            return state

        # Handle text content
        content = response.content
        if isinstance(content, list):
            text_parts = [c.get('text', '') if isinstance(c, dict) else str(c) for c in content]
            content = ' '.join(filter(None, text_parts))
        state["final_answer"] = content or "No response generated."
    except Exception as e:
        import traceback
        error_detail = traceback.format_exc()
        print(f"ERROR IN GENERATE_ANSWER_NODE:\n{error_detail}")
        state["final_answer"] = f"CRITICAL ERROR: {str(e)}"

    return state
