from datetime import datetime, timezone
from typing import Dict, Any

def get_utc_timestamp() -> str:
    """
    Get current UTC timestamp in ISO 8601 format.
    Returns: "2024-01-15T14:30:45.123456Z"
    """
    return datetime.now(timezone.utc).isoformat()

def add_timestamps(document: Dict[str, Any], update: bool = False) -> Dict[str, Any]:
    """
    Add created_at and optionally updated_at timestamps to a document.
    
    Args:
        document: The document to add timestamps to
        update: If True, adds updated_at. If False, adds created_at.
    
    Returns:
        Document with timestamps added
    """
    timestamp = get_utc_timestamp()
    
    if update:
        document["updated_at"] = timestamp
    else:
        document["created_at"] = timestamp
        # For new documents, created_at and updated_at are the same
        document["updated_at"] = timestamp
    
    return document

def prepare_document_for_insert(document: Dict[str, Any]) -> Dict[str, Any]:
    """
    Prepare a document for MongoDB insertion by adding standard fields.
    
    Args:
        document: The document to prepare
        
    Returns:
        Document ready for insertion with timestamps and metadata
    """
    # Add timestamps
    document = add_timestamps(document, update=False)
    
    return document

def prepare_document_for_update(updates: Dict[str, Any]) -> Dict[str, Any]:
    """
    Prepare updates for MongoDB by adding updated_at timestamp.
    
    Args:
        updates: The update operations
        
    Returns:
        Updates with timestamp added
    """
    # Add updated_at timestamp
    updates = add_timestamps(updates, update=True)
    
    return updates 