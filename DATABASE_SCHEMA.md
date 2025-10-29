# Database Schema - Complete Restructure

## Migration Applied
**File:** `20251029000000_initial_schema.sql`  
**Date:** October 29, 2025  
**Status:** ✅ Applied Successfully

## Overview
Complete database restructure with clean migrations. All tables now have `event_id` as the first column immediately after their primary key (ID column).

## Table Structures

### 1. **events** (Primary Table)
```sql
event_id UUID PRIMARY KEY
event_name VARCHAR(200)
event_type event_type
event_date DATE
venue_name VARCHAR(200)
venue_address TEXT
max_capacity INTEGER
rsvp_deadline DATE
description TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### 2. **user_events** (User-Event Association)
```sql
user_event_id UUID PRIMARY KEY
user_id UUID (FK → auth.users)
event_id UUID (FK → events)
role VARCHAR(50)
is_primary BOOLEAN
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### 3. **families** (✅ event_id as 2nd column)
```sql
family_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
family_name VARCHAR(200)
primary_contact_email VARCHAR(200)
invitation_token VARCHAR(500)
seats_allocated INTEGER
invitation_sent_at TIMESTAMPTZ
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### 4. **guests** (✅ event_id as 2nd column)
```sql
guest_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
family_id UUID (FK → families)
first_name VARCHAR(100)
last_name VARCHAR(100)
email VARCHAR(200)
phone VARCHAR(20)
age_group age_group_type
is_family_head BOOLEAN
dietary_restrictions TEXT[]
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### 5. **rsvps** (✅ event_id as 2nd column)
```sql
rsvp_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
family_id UUID (FK → families)
submitted_at TIMESTAMPTZ
total_attending INTEGER
dietary_notes TEXT
accessibility_needs TEXT
additional_comments TEXT
last_modified TIMESTAMPTZ
```

### 6. **guest_responses** (✅ event_id as 2nd column)
```sql
response_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
rsvp_id UUID (FK → rsvps)
guest_id UUID (FK → guests)
attending_status attending_status_type
meal_preference VARCHAR(50)
created_at TIMESTAMPTZ
```

### 7. **rsvp_history** (✅ event_id as 2nd column)
```sql
history_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
rsvp_id UUID (FK → rsvps)
changed_by VARCHAR(200)
change_type VARCHAR(50)
old_values JSONB
new_values JSONB
changed_at TIMESTAMPTZ
```

### 8. **vendor_expenses** (✅ event_id as 2nd column + Updated Statuses)
```sql
expense_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
title TEXT
contact_person TEXT
contact_number TEXT
amount DECIMAL(10, 2)
status vendor_expense_status ← NEW TYPE
notes TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

**New Status Values:**
- `not_started` (default)
- `in_progress`
- `completed`
- `cancelled`

### 9. **general_expenses** (✅ event_id as 2nd column)
```sql
expense_id UUID PRIMARY KEY
event_id UUID (FK → events) ← First column after PK
title TEXT
amount DECIMAL(10, 2)
notes TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

## Custom Types/Enums

### event_type
- wedding
- birthday
- anniversary
- corporate_event
- baby_shower
- engagement
- graduation
- retirement
- other

### age_group_type
- adult
- child
- infant

### attending_status_type
- yes
- no
- maybe

### vendor_expense_status (NEW)
- not_started
- in_progress
- completed
- cancelled

## Functions & Triggers

### Auto-Update Triggers
- `update_updated_at_column()` - Updates `updated_at` timestamp
- Applied to: events, user_events, families, guests, vendor_expenses, general_expenses

### Business Logic Functions
- `generate_invitation_token()` - Auto-generates invitation tokens for families
- `validate_rsvp_attendance()` - Ensures RSVP attendance doesn't exceed allocated seats
- `log_rsvp_changes()` - Logs all RSVP changes to rsvp_history table

## Views

### v_family_guest_count
Shows family statistics with guest counts by age group.

### v_rsvp_summary
Shows event-level RSVP statistics (families responded, total attending, etc.)

## Security

**Row Level Security (RLS):** DISABLED on all tables for easier development.

## Key Changes from Previous Schema

1. ✅ **event_id Position:** Now the first column after primary key in ALL relevant tables
2. ✅ **Vendor Expense Statuses:** Updated from (pending, paid, cancelled) to (not_started, in_progress, completed, cancelled)
3. ✅ **Clean Migration:** Single migration file instead of multiple incremental migrations
4. ✅ **No Legacy Tables:** Removed `weddings` table completely
5. ✅ **Consistent Structure:** All tables follow the same pattern: ID → event_id → other fields

## Migration History

All previous migrations have been deleted and replaced with:
- `20251029000000_initial_schema.sql` - Complete schema from scratch

---
**Database Reset:** Complete
**Status:** Ready for use
