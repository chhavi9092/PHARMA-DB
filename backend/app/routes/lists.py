from fastapi import APIRouter, HTTPException, status
from fastapi.responses import JSONResponse
from app.core.database import get_supabase_client
from typing import List, Dict, Any, Optional
from fastapi import UploadFile, File
import csv
from io import StringIO

router = APIRouter(prefix='/lists', tags=['lists'])

def _get_supabase():
    return get_supabase_client()

@router.get('', response_model=List[Dict[str, Any]])
def get_lists(category: Optional[str] = None, subdomain_id: Optional[int] = None, limit: int = 100):
    """
    Get all lists, optionally filtered by category or subdomain_id
    Maps to list_requests table with subdomain information
    Only returns lists that have actual entries (non-empty lists)
    """
    sb = _get_supabase()
    try:
        # Use a more efficient query to get lists with their subdomain info
        query = sb.table('list_requests').select('*, subdomains(*)')
        
        if subdomain_id is not None:
            query = query.eq('subdomain_id', subdomain_id)
        
        resp = query.limit(limit).order('created_at', desc=True).execute()
        lists = resp.data if hasattr(resp, 'data') else resp
        
        # Table mapping for subdomain entries
        table_mapping = {
            'Target Lists': 'target_list_entries',
            'Call Lists': 'call_list_entries',
            'Formulary Decision-Maker Lists': 'formulary_decision_entries',
            'IDN/Health System Lists': 'idn_health_system_entries',
            'Event Invitation Lists': 'event_invitation_entries',
            'Digital Engagement Lists': 'digital_engagement_entries',
            'High-Value Prescriber Lists': 'high_value_prescriber_entries',
            'Competitor Target Lists': 'competitor_target_entries'
        }
        
        # Filter to only include lists with entries
        filtered_lists = []
        for list_item in lists:
            version_resp = sb.table('list_versions').select('*').eq('request_id', list_item['request_id']).eq('is_current', True).order('version_number', desc=True).limit(1).execute()
            if version_resp.data and len(version_resp.data) > 0:
                list_item['current_version'] = version_resp.data[0]
                
                # Check if this list has actual entries
                if list_item.get('subdomains'):
                    subdomain_name = list_item['subdomains']['subdomain_name']
                    entry_table = table_mapping.get(subdomain_name)
                    
                    if entry_table:
                        # Check if there are entries for this version
                        entries_resp = sb.table(entry_table).select('entry_id', count='exact').eq('version_id', version_resp.data[0]['version_id']).limit(1).execute()
                        # Only include this list if it has entries
                        if entries_resp.count and entries_resp.count > 0:
                            filtered_lists.append(list_item)
                    else:
                        # If no entry table mapping, include it anyway
                        filtered_lists.append(list_item)
                else:
                    # If no subdomain info, include it anyway
                    filtered_lists.append(list_item)
        
        return filtered_lists
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── Domain-scoped endpoints MUST be before /{list_id} to avoid greedy matching ──

@router.get('/domain/{domain_id}/worklogs', response_model=List[Dict[str, Any]])
def get_work_logs_by_domain(domain_id: int, limit: int = 100):
    """
    Get work logs for all lists in a specific domain.
    Two-step: get subdomain IDs for domain → get request IDs → get work_logs.
    """
    sb = _get_supabase()
    try:
        sub_resp = sb.table('subdomains').select('subdomain_id').eq('domain_id', domain_id).execute()
        subdomain_ids = [s['subdomain_id'] for s in (sub_resp.data or [])]
        if not subdomain_ids:
            return []
        req_resp = sb.table('list_requests').select('request_id').in_('subdomain_id', subdomain_ids).execute()
        request_ids = [r['request_id'] for r in (req_resp.data or [])]
        if not request_ids:
            return []
        resp = sb.table('work_logs').select('*').in_('request_id', request_ids).order('activity_date', desc=True).limit(limit).execute()
        return resp.data if hasattr(resp, 'data') else []
    except Exception as e:
        print(f"[ERROR] get_work_logs_by_domain: {e}")
        import traceback; print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/domain/{domain_id}/versions', response_model=List[Dict[str, Any]])
def get_versions_by_domain(domain_id: int, limit: int = 100):
    """
    Get all list versions for a specific domain.
    Two-step: subdomain IDs → request IDs → versions enriched with list info.
    """
    sb = _get_supabase()
    try:
        sub_resp = sb.table('subdomains').select('subdomain_id, subdomain_name').eq('domain_id', domain_id).execute()
        subdomains = sub_resp.data or []
        subdomain_ids = [s['subdomain_id'] for s in subdomains]
        if not subdomain_ids:
            return []
        req_resp = sb.table('list_requests').select('*').in_('subdomain_id', subdomain_ids).execute()
        requests = req_resp.data or []
        request_ids = [r['request_id'] for r in requests if r.get('request_id') is not None]
        req_map = {r['request_id']: r for r in requests}
        sub_map = {s['subdomain_id']: s['subdomain_name'] for s in subdomains}
        if request_ids:
            ver_resp = sb.table('list_versions').select('*').in_('request_id', request_ids).order('version_id', desc=True).limit(limit).execute()
        else:
            ver_resp = sb.table('list_versions').select('*').order('version_id', desc=True).limit(limit).execute()
        versions = ver_resp.data or []
        for v in versions:
            v.setdefault('created_by', v.pop('version_user', 'Unknown'))
            # version_meta is stored as a JSON dict in Supabase (e.g. {"demo": "v1"})
            # Convert it to a human-readable string
            raw_meta = v.pop('version_meta', 'Update')
            if isinstance(raw_meta, dict):
                # Try to get a meaningful label from the dict, fallback to "Update"
                change_type = raw_meta.get('type') or raw_meta.get('change_type') or raw_meta.get('label') or 'Update'
            else:
                change_type = str(raw_meta) if raw_meta else 'Update'
            v.setdefault('change_type', change_type)
            req = req_map.get(v.get('request_id'), {})
            subdomain_name = sub_map.get(req.get('subdomain_id', -1), 'Unknown')
            v['list_requests'] = {**req, 'subdomains': {'subdomain_name': subdomain_name}}
        return versions
    except Exception as e:
        print(f"[ERROR] get_versions_by_domain: {e}")
        import traceback; print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/{list_id}', response_model=Dict[str, Any])
def get_list_detail(list_id: int):
    """
    Get detailed information for a specific list
    Returns list_request with related data and current snapshot items
    """
    sb = _get_supabase()
    try:
        print(f"\n[DEBUG GET_LIST_DETAIL] Fetching list {list_id}")
        
        # Get the list request
        resp = sb.table('list_requests').select('*').eq('request_id', list_id).execute()
        data = resp.data if hasattr(resp, 'data') else resp
        
        if not data or len(data) == 0:
            raise HTTPException(status_code=404, detail='List not found')
        
        list_data = data[0]
        print(f"[DEBUG GET_LIST_DETAIL] Found list: {list_data.get('request_purpose')}")
        
        # Get subdomain info
        subdomain_resp = sb.table('subdomains').select('*').eq('subdomain_id', list_data['subdomain_id']).execute()
        if subdomain_resp.data and len(subdomain_resp.data) > 0:
            list_data['subdomain'] = subdomain_resp.data[0]
            subdomain_name = subdomain_resp.data[0]['subdomain_name']
            print(f"[DEBUG GET_LIST_DETAIL] Subdomain: {subdomain_name}")
        else:
            subdomain_name = None
            print(f"[DEBUG GET_LIST_DETAIL] No subdomain found")
        
        # Get latest version info if exists (filter by is_current=True)
        version_resp = sb.table('list_versions').select('*').eq('request_id', list_id).eq('is_current', True).order('version_number', desc=True).limit(1).execute()
        current_version = None
        if version_resp.data and len(version_resp.data) > 0:
            current_version = version_resp.data[0]
            list_data['current_version'] = current_version
            print(f"[DEBUG GET_LIST_DETAIL] Current version: {current_version['version_number']}, version_id: {current_version['version_id']}")
            
            # Get items for the current version from the appropriate entry table
            if subdomain_name:
                table_mapping = {
                    'Target Lists': 'target_list_entries',
                    'Call Lists': 'call_list_entries',
                    'Formulary Decision-Maker Lists': 'formulary_decision_entries',
                    'IDN/Health System Lists': 'idn_health_system_entries',
                    'Event Invitation Lists': 'event_invitation_entries',
                    'Digital Engagement Lists': 'digital_engagement_entries',
                    'High-Value Prescriber Lists': 'high_value_prescriber_entries',
                    'Competitor Target Lists': 'competitor_target_entries'
                }
                entry_table = table_mapping.get(subdomain_name)
                print(f"[DEBUG GET_LIST_DETAIL] Entry table: {entry_table}")

                if entry_table:
                    items_data = []

                    # Try current version first
                    if current_version:
                        items_resp = sb.table(entry_table).select('*').eq('version_id', current_version['version_id']).execute()
                        items_data = items_resp.data or []
                        print(f"[DEBUG GET_LIST_DETAIL] Items from current version: {len(items_data)}")

                    # Fallback: try all versions for this list_request
                    if not items_data:
                        all_ver_resp = sb.table('list_versions').select('version_id').eq('request_id', list_id).execute()
                        all_version_ids = [v['version_id'] for v in (all_ver_resp.data or [])]
                        if all_version_ids:
                            items_resp = sb.table(entry_table).select('*').in_('version_id', all_version_ids).execute()
                            items_data = items_resp.data or []
                            print(f"[DEBUG GET_LIST_DETAIL] Items from all versions: {len(items_data)}")

                    # Final fallback: show empty rather than ALL entries from the table
                    if not items_data:
                        print(f"[DEBUG GET_LIST_DETAIL] No entries found for this request's versions")

                    if items_data:
                        list_data['current_snapshot'] = {
                            'version_id': current_version['version_id'] if current_version else None,
                            'version_number': current_version['version_number'] if current_version else 1,
                            'items': items_data
                        }
                        print(f"[DEBUG GET_LIST_DETAIL] Added current_snapshot with {len(items_data)} items")
        else:
            print(f"[DEBUG GET_LIST_DETAIL] No version found, trying direct table fetch")
            # No version at all — do a direct fetch from the entry table by subdomain
            if subdomain_name:
                table_mapping2 = {
                    'Target Lists': 'target_list_entries',
                    'Call Lists': 'call_list_entries',
                    'Formulary Decision-Maker Lists': 'formulary_decision_entries',
                    'IDN/Health System Lists': 'idn_health_system_entries',
                    'Event Invitation Lists': 'event_invitation_entries',
                    'Digital Engagement Lists': 'digital_engagement_entries',
                    'High-Value Prescriber Lists': 'high_value_prescriber_entries',
                    'Competitor Target Lists': 'competitor_target_entries'
                }
                entry_table2 = table_mapping2.get(subdomain_name)
                if entry_table2:
                    items_resp2 = sb.table(entry_table2).select('*').execute()
                    if items_resp2.data:
                        list_data['current_snapshot'] = {'version_id': None, 'version_number': 1, 'items': items_resp2.data}
        
        print(f"[DEBUG GET_LIST_DETAIL] Returning list_data with keys: {list_data.keys()}")
        return list_data
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR GET_LIST_DETAIL] Exception: {str(e)}")
        import traceback
        print(f"[ERROR GET_LIST_DETAIL] Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', status_code=status.HTTP_201_CREATED)
def create_list(payload: Dict[str, Any]):
    """
    Create a new list
    Required fields: subdomain_id, requester_name, request_purpose
    """
    sb = _get_supabase()
    try:
        # Validate required fields
        if 'subdomain_id' not in payload:
            raise HTTPException(status_code=400, detail='subdomain_id is required')
        if 'requester_name' not in payload:
            raise HTTPException(status_code=400, detail='requester_name is required')
        if 'request_purpose' not in payload:
            raise HTTPException(status_code=400, detail='request_purpose is required')
        
        # Set default status if not provided
        if 'status' not in payload:
            payload['status'] = 'In Progress'
        
        resp = sb.table('list_requests').insert(payload).execute()
        data = resp.data if hasattr(resp, 'data') else resp
        
        if data and len(data) > 0:
            return data[0]
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{list_id}')
def update_list(list_id: int, payload: Dict[str, Any]):
    """
    Update an existing list
    """
    sb = _get_supabase()
    try:
        # Remove fields that shouldn't be updated
        payload.pop('request_id', None)
        payload.pop('created_at', None)
        
        resp = sb.table('list_requests').update(payload).eq('request_id', list_id).execute()
        data = resp.data if hasattr(resp, 'data') else resp
        
        if not data or len(data) == 0:
            raise HTTPException(status_code=404, detail='List not found')
        
        return data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{list_id}')
def delete_list(list_id: int):
    """
    Delete a list
    """
    sb = _get_supabase()
    try:
        resp = sb.table('list_requests').delete().eq('request_id', list_id).execute()
        return JSONResponse(status_code=200, content={'deleted': True, 'list_id': list_id})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/{list_id}/items', status_code=status.HTTP_201_CREATED)
def add_items_to_list(list_id: int, payload: Dict[str, Any]):
    """
    Add items to a list (creates a new version)
    Expected payload: { "items": [...], "updated_by": "user_name" }
    """
    sb = _get_supabase()
    try:
        items = payload.get('items', [])
        updated_by = payload.get('updated_by', 'Unknown')
        
        print(f"[DEBUG] Adding items to list {list_id}")
        print(f"[DEBUG] Number of items: {len(items)}")
        print(f"[DEBUG] First item sample: {items[0] if items else 'No items'}")
        
        if not items:
            raise HTTPException(status_code=400, detail='No items provided')
        
        # Get current list to find subdomain
        list_resp = sb.table('list_requests').select('*').eq('request_id', list_id).execute()
        if not list_resp.data or len(list_resp.data) == 0:
            raise HTTPException(status_code=404, detail='List not found')
        
        list_data = list_resp.data[0]
        subdomain_id = list_data['subdomain_id']
        
        # Get subdomain to determine the correct entry table
        subdomain_resp = sb.table('subdomains').select('subdomain_name').eq('subdomain_id', subdomain_id).execute()
        if not subdomain_resp.data or len(subdomain_resp.data) == 0:
            raise HTTPException(status_code=404, detail='Subdomain not found')
        
        subdomain_name = subdomain_resp.data[0]['subdomain_name']
        print(f"[DEBUG] Subdomain name: {subdomain_name}")
        
        # Map subdomain to entry table
        table_mapping = {
            'Target Lists': 'target_list_entries',
            'Call Lists': 'call_list_entries',
            'Formulary Decision-Maker Lists': 'formulary_decision_entries',
            'IDN/Health System Lists': 'idn_health_system_entries',
            'Event Invitation Lists': 'event_invitation_entries',
            'Digital Engagement Lists': 'digital_engagement_entries',
            'High-Value Prescriber Lists': 'high_value_prescriber_entries',
            'Competitor Target Lists': 'competitor_target_entries'
        }
        
        entry_table = table_mapping.get(subdomain_name)
        if not entry_table:
            raise HTTPException(status_code=400, detail=f'Unknown subdomain: {subdomain_name}')
        
        print(f"[DEBUG] Using entry table: {entry_table}")
        
        # Get the latest version number
        version_resp = sb.table('list_versions').select('version_number').eq('request_id', list_id).order('version_number', desc=True).limit(1).execute()
        next_version = 1
        if version_resp.data and len(version_resp.data) > 0:
            next_version = version_resp.data[0]['version_number'] + 1
        
        print(f"[DEBUG] Creating version: {next_version}")
        
        # Set all previous versions to is_current = False
        print(f"[DEBUG] Setting previous versions to is_current=False")
        sb.table('list_versions').update({'is_current': False}).eq('request_id', list_id).execute()
        
        # Create new version
        version_data = {
            'request_id': list_id,
            'version_number': next_version,
            'change_type': 'Update',
            'change_rationale': f'Added {len(items)} items via CSV upload',
            'created_by': updated_by,
            'is_current': True
        }
        version_insert = sb.table('list_versions').insert(version_data).execute()
        
        if not version_insert.data or len(version_insert.data) == 0:
            raise HTTPException(status_code=500, detail='Failed to create version')
        
        version_id = version_insert.data[0]['version_id']
        print(f"[DEBUG] Created version_id: {version_id}")
        
        # Insert items into the appropriate entry table
        # Add version_id to each item
        items_with_version = [{**item, 'version_id': version_id} for item in items]
        
        print(f"[DEBUG] Inserting {len(items_with_version)} items into {entry_table}")
        print(f"[DEBUG] Sample item with version: {items_with_version[0] if items_with_version else 'No items'}")
        print(f"[DEBUG] All items with version_id: {items_with_version}")
        
        try:
            items_resp = sb.table(entry_table).insert(items_with_version).execute()
            print(f"[DEBUG] Insert response type: {type(items_resp)}")
            print(f"[DEBUG] Insert response data: {items_resp.data if hasattr(items_resp, 'data') else 'No data attribute'}")
            print(f"[DEBUG] Insert response full: {items_resp}")
        except Exception as insert_error:
            print(f"[ERROR] Insert failed with error: {str(insert_error)}")
            print(f"[ERROR] Error type: {type(insert_error)}")
            import traceback
            print(f"[ERROR] Traceback: {traceback.format_exc()}")
            
            # Extract meaningful error message for the user
            error_msg = str(insert_error)
            if 'check constraint' in error_msg.lower():
                # Extract the constraint name and provide helpful message
                if 'importance_check' in error_msg:
                    error_msg = 'Invalid value for "importance" field. Expected values: Tier 1, Tier 2, or Tier 3'
                elif 'tier_check' in error_msg:
                    error_msg = 'Invalid value for "tier" field. Expected values: A, B, or C'
                elif 'influence_level_check' in error_msg:
                    error_msg = 'Invalid value for "influence_level" field. Expected values: High, Medium, or Low'
                elif 'conversion_potential_check' in error_msg:
                    error_msg = 'Invalid value for "conversion_potential" field. Expected values: High, Medium, or Low'
                else:
                    error_msg = f'Data validation error: One or more fields contain invalid values. Please check your CSV file matches the sample template.'
            
            raise HTTPException(status_code=400, detail=error_msg)
        
        # Verify items were actually inserted
        inserted_count = len(items_resp.data) if hasattr(items_resp, 'data') and items_resp.data else 0
        print(f"[DEBUG] Successfully inserted {inserted_count} items")
        
        if inserted_count == 0:
            print(f"[WARNING] No items were inserted into {entry_table}")
            raise HTTPException(status_code=500, detail='Failed to insert items into database')
        
        return {
            'success': True,
            'version_id': version_id,
            'version_number': next_version,
            'items_added': inserted_count,
            'table_used': entry_table
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Exception in add_items_to_list: {str(e)}")
        print(f"[ERROR] Exception type: {type(e)}")
        import traceback
        print(f"[ERROR] Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))



@router.post('/{list_id}/upload-csv', status_code=status.HTTP_201_CREATED)
async def upload_csv_to_list(list_id: int, file: UploadFile = File(...), updated_by: str = "CSV Upload"):
    """
    Bulk upload CSV file for a specific list_id
    Parses CSV → creates items → reuses add_items_to_list() logic
    """
    sb = _get_supabase()
    try:
        
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail='Only CSV files are supported.')

    
        contents = await file.read()
        csv_text = contents.decode('utf-8')
        reader = csv.DictReader(StringIO(csv_text))
        rows = [dict(row) for row in reader]

        if not rows:
            raise HTTPException(status_code=400, detail='CSV file is empty.')

        
        payload = {
            "items": rows,
            "updated_by": updated_by
        }

        
        return add_items_to_list(list_id=list_id, payload=payload)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@router.get('/{list_id}/diff', response_model=Dict[str, Any])
def get_list_diff(list_id: int):
    """
    Compare the original version (v1) against the current version of a list.
    Returns entry-level diff: added, removed, and unchanged entries.
    """
    sb = _get_supabase()
    try:
        # Get the list + subdomain
        list_resp = sb.table('list_requests').select('*, subdomains(subdomain_name)').eq('request_id', list_id).execute()
        if not list_resp.data:
            raise HTTPException(status_code=404, detail='List not found')
        list_data = list_resp.data[0]
        subdomain_name = (list_data.get('subdomains') or {}).get('subdomain_name')

        table_mapping = {
            'Target Lists': 'target_list_entries',
            'Call Lists': 'call_list_entries',
            'Formulary Decision-Maker Lists': 'formulary_decision_entries',
            'IDN/Health System Lists': 'idn_health_system_entries',
            'Event Invitation Lists': 'event_invitation_entries',
            'Digital Engagement Lists': 'digital_engagement_entries',
            'High-Value Prescriber Lists': 'high_value_prescriber_entries',
            'Competitor Target Lists': 'competitor_target_entries',
        }
        entry_table = table_mapping.get(subdomain_name)
        if not entry_table:
            raise HTTPException(status_code=400, detail=f'Cannot diff unknown subdomain: {subdomain_name}')

        # Get all versions for this list, ordered by version number
        versions_resp = sb.table('list_versions').select('*').eq('request_id', list_id).order('version_number').execute()
        versions = versions_resp.data or []

        if len(versions) < 2:
            return {
                'list_id': list_id,
                'message': 'Only one version exists — no diff available yet.',
                'versions_count': len(versions),
                'added': [],
                'removed': [],
                'unchanged_count': 0,
            }

        v1 = versions[0]
        current_v = versions[-1]

        # Fetch entries for v1 and current
        v1_resp = sb.table(entry_table).select('*').eq('version_id', v1['version_id']).execute()
        current_resp = sb.table(entry_table).select('*').eq('version_id', current_v['version_id']).execute()

        v1_entries = v1_resp.data or []
        current_entries = current_resp.data or []

        # Build sets keyed by entry_id for comparison
        v1_ids = {e['entry_id'] for e in v1_entries}
        current_ids = {e['entry_id'] for e in current_entries}

        # Entries added since v1 (in current but not in v1)
        added_ids   = current_ids - v1_ids
        # Entries removed since v1 (in v1 but not in current)
        removed_ids = v1_ids - current_ids
        # Entries present in both
        same_ids    = v1_ids & current_ids

        added_entries   = [e for e in current_entries if e['entry_id'] in added_ids]
        removed_entries = [e for e in v1_entries     if e['entry_id'] in removed_ids]

        return {
            'list_id': list_id,
            'list_name': subdomain_name,
            'requester': list_data.get('requester_name'),
            'purpose': list_data.get('request_purpose'),
            'v1': {
                'version_id': v1['version_id'],
                'version_number': v1['version_number'],
                'created_at': v1['created_at'],
                'created_by': v1['created_by'],
                'entry_count': len(v1_entries),
            },
            'current': {
                'version_id': current_v['version_id'],
                'version_number': current_v['version_number'],
                'created_at': current_v['created_at'],
                'created_by': current_v['created_by'],
                'entry_count': len(current_entries),
            },
            'summary': {
                'added_count': len(added_entries),
                'removed_count': len(removed_entries),
                'unchanged_count': len(same_ids),
                'net_change': len(current_entries) - len(v1_entries),
            },
            'added': added_entries,
            'removed': removed_entries,
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        print(f"[ERROR] get_list_diff: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))
